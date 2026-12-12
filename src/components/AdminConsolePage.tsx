import { useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CircleAlert,
  CheckCircle2,
  ExternalLink,
  LogOut,
  Pin,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  ADMIN_EMAILS,
  DEFAULT_LEADERSHIP,
  DEFAULT_ROSTERS,
  DEFAULT_SPONSORS,
} from '../data/evilNationDefaults';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  CrewApplication,
  LeadershipMember,
  LeadershipTier,
  NewsCategory,
  NewsPost,
  PageId,
  Scrimmage,
  Sponsor,
  TeamfightRoster,
  Tournament,
} from '../types';

interface AdminConsolePageProps {
  user: User | null;
  isAdmin: boolean;
  scrimmages: Scrimmage[];
  applications: CrewApplication[];
  rosters: TeamfightRoster[];
  sponsors: Sponsor[];
  leadership: LeadershipMember[];
  tournaments: Tournament[];
  news: NewsPost[];
  onSaveLeadership: (next: LeadershipMember[]) => Promise<void>;
  onSaveTournaments: (next: Tournament[]) => Promise<void>;
  onSaveNews: (next: NewsPost[]) => Promise<void>;
  onSignIn: () => void;
  onSignOut: () => void;
  onNavigate: (page: PageId, anchor?: string) => void;
}

type AdminTab =
  | 'scrimmages'
  | 'applications'
  | 'rosters'
  | 'leadership'
  | 'tournaments'
  | 'announcements'
  | 'sponsors'
  | 'access';

export function AdminConsolePage({
  user,
  isAdmin,
  scrimmages,
  applications,
  rosters,
  sponsors,
  leadership,
  tournaments,
  news,
  onSaveLeadership,
  onSaveTournaments,
  onSaveNews,
  onSignIn,
  onSignOut,
  onNavigate,
}: AdminConsolePageProps) {
  const [tab, setTab] = useState<AdminTab>('scrimmages');
  const [banner, setBanner] = useState<{
    type: 'ok' | 'err';
    msg: string;
  } | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [ignInputs, setIgnInputs] = useState<Record<string, string>>({});

  // Sponsor form
  const [sponsorName, setSponsorName] = useState('');
  const [sponsorTier, setSponsorTier] = useState('Major Sponsor');
  const [sponsorDesc, setSponsorDesc] = useState('');
  const [sponsorLink, setSponsorLink] = useState('');

  // Leadership form
  const [leadIgn, setLeadIgn] = useState('');
  const [leadTitle, setLeadTitle] = useState('Division Leader');
  const [leadTier, setLeadTier] = useState<LeadershipTier>('division');
  const [leadRoleDetail, setLeadRoleDetail] = useState('');
  const [leadFb, setLeadFb] = useState('');

  // Tournament form
  const [tourneyName, setTourneyName] = useState('');
  const [tourneyDiv, setTourneyDiv] = useState('Fighting Field 5v5 Teamfight');
  const [tourneyFormat, setTourneyFormat] = useState(
    'Double Elimination · 6-Game Set',
  );
  const [tourneyPrize, setTourneyPrize] = useState('Official Sponsor Pool');
  const [tourneyStart, setTourneyStart] = useState('');
  const [tourneyEnd, setTourneyEnd] = useState('');
  const [tourneyStatus, setTourneyStatus] =
    useState<Tournament['status']>('upcoming');
  const [tourneySquad, setTourneySquad] = useState('SUPERTEAM');
  const [tourneyPlacement, setTourneyPlacement] = useState('Registered');
  const [tourneySummary, setTourneySummary] = useState('');

  // Announcement form
  const [newsTitle, setNewsTitle] = useState('');
  const [newsCategory, setNewsCategory] =
    useState<NewsCategory>('Announcement');
  const [newsAuthor, setNewsAuthor] = useState('EVIL•CLAIR');
  const [newsSummary, setNewsSummary] = useState('');
  const [newsBody, setNewsBody] = useState('');
  const [newsPinned, setNewsPinned] = useState(false);

  const pendingScrims = useMemo(
    () => scrimmages.filter((s) => s.status === 'pending').length,
    [scrimmages],
  );
  const pendingApps = useMemo(
    () => applications.filter((a) => a.status === 'pending').length,
    [applications],
  );

  // --- Existing Firestore operations ---
  const syncDefaultRosters = async () => {
    if (!user || !isAdmin) return;
    setBusyKey('seed-rosters');
    setBanner(null);
    try {
      const batch = writeBatch(db);
      for (const r of DEFAULT_ROSTERS) {
        batch.set(doc(db, 'teamfightRosters', r.id), {
          squadName: r.squadName,
          category: r.category,
          displayOrder: r.displayOrder,
          players: r.players,
          updatedByUid: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setBanner({
        type: 'ok',
        msg: 'Official screenshot Teamfight rosters synced to Firestore.',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'teamfightRosters');
    } finally {
      setBusyKey(null);
    }
  };

  const syncDefaultSponsors = async () => {
    if (!user || !isAdmin) return;
    setBusyKey('seed-sponsors');
    setBanner(null);
    try {
      const batch = writeBatch(db);
      for (const s of DEFAULT_SPONSORS) {
        batch.set(doc(db, 'sponsors', s.id), {
          name: s.name,
          tier: s.tier,
          description: s.description,
          link: s.link,
          displayOrder: s.displayOrder,
          isActive: true,
          updatedByUid: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      setBanner({
        type: 'ok',
        msg: 'Active Major Sponsors initialized in Firestore (EVIL NONE excluded).',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'sponsors');
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddPlayerToRoster = async (roster: TeamfightRoster) => {
    if (!user || !isAdmin) return;
    const ign = (ignInputs[roster.id] || '').trim().slice(0, 50);
    if (!ign) return;
    if (roster.players.length >= 100) {
      setBanner({
        type: 'err',
        msg: `${roster.squadName} has reached the 100-player limit.`,
      });
      return;
    }
    setBusyKey(`add-${roster.id}`);
    setBanner(null);
    try {
      const nextPlayers = [...roster.players, ign];
      await setDoc(doc(db, 'teamfightRosters', roster.id), {
        squadName: roster.squadName,
        category: roster.category,
        displayOrder: roster.displayOrder,
        players: nextPlayers,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      setIgnInputs((prev) => ({ ...prev, [roster.id]: '' }));
      setBanner({
        type: 'ok',
        msg: `Added ${ign} to ${roster.squadName}.`,
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `teamfightRosters/${roster.id}`,
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemovePlayerFromRoster = async (
    roster: TeamfightRoster,
    index: number,
  ) => {
    if (!user || !isAdmin) return;
    setBusyKey(`rm-${roster.id}-${index}`);
    setBanner(null);
    try {
      const nextPlayers = roster.players.filter((_, i) => i !== index);
      await setDoc(doc(db, 'teamfightRosters', roster.id), {
        squadName: roster.squadName,
        category: roster.category,
        displayOrder: roster.displayOrder,
        players: nextPlayers,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      setBanner({
        type: 'ok',
        msg: `Updated ${roster.squadName} roster.`,
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `teamfightRosters/${roster.id}`,
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleAddSponsor = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    const cleanName = sponsorName.trim().slice(0, 60);
    const cleanTier = sponsorTier.trim().slice(0, 40) || 'Major Sponsor';
    const cleanDesc = sponsorDesc.trim().slice(0, 200);
    const cleanLink = sponsorLink.trim().slice(0, 220);

    if (cleanName.length < 2) {
      setBanner({
        type: 'err',
        msg: 'Sponsor name must be at least 2 characters.',
      });
      return;
    }
    if (cleanName.toUpperCase() === 'EVIL NONE') {
      setBanner({
        type: 'err',
        msg: 'EVIL NONE is permanently removed and cannot be added.',
      });
      return;
    }

    const docId =
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60) || `sponsor-${Date.now()}`;

    setBusyKey('add-sponsor');
    setBanner(null);
    try {
      await setDoc(doc(db, 'sponsors', docId), {
        name: cleanName,
        tier: cleanTier,
        description: cleanDesc,
        link: cleanLink,
        displayOrder: sponsors.length + 1,
        isActive: true,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      setSponsorName('');
      setSponsorDesc('');
      setSponsorLink('');
      setBanner({
        type: 'ok',
        msg: `Added Major Sponsor "${cleanName}".`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `sponsors/${docId}`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteSponsor = async (id: string) => {
    if (!user || !isAdmin) return;
    setBusyKey(`del-sponsor-${id}`);
    try {
      await deleteDoc(doc(db, 'sponsors', id));
      setBanner({ type: 'ok', msg: 'Sponsor removed.' });
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `sponsors/${id}`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleUpdateScrim = async (id: string, status: Scrimmage['status']) => {
    setBusyKey(`scrim-${id}`);
    try {
      await updateDoc(doc(db, 'scrimmages', id), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `scrimmages/${id}`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteScrim = async (id: string) => {
    setBusyKey(`del-scrim-${id}`);
    try {
      await deleteDoc(doc(db, 'scrimmages', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `scrimmages/${id}`);
    } finally {
      setBusyKey(null);
    }
  };

  const handleUpdateApplication = async (
    app: CrewApplication,
    nextStatus: CrewApplication['status'],
  ) => {
    if (!user || !isAdmin) return;
    setBusyKey(`app-${app.id}`);
    setBanner(null);
    try {
      if (nextStatus === 'accepted') {
        const poolId = app.gender === 'Female' ? 'pool-girls' : 'pool-boys';
        const fallbackPool = DEFAULT_ROSTERS.find((r) => r.id === poolId)!;
        const currentPool =
          rosters.find((r) => r.id === poolId) ?? fallbackPool;
        const cleanIgn = app.ign.trim().slice(0, 50);
        const alreadyPresent = currentPool.players.some(
          (p) => p.trim().toLowerCase() === cleanIgn.toLowerCase(),
        );

        const batch = writeBatch(db);
        batch.update(doc(db, 'crewApplications', app.id), {
          status: 'accepted',
          updatedAt: serverTimestamp(),
        });
        if (!alreadyPresent && currentPool.players.length < 100) {
          batch.set(doc(db, 'teamfightRosters', poolId), {
            squadName: currentPool.squadName,
            category: currentPool.category,
            displayOrder: currentPool.displayOrder,
            players: [...currentPool.players, cleanIgn],
            updatedByUid: user.uid,
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
        setBanner({
          type: 'ok',
          msg: alreadyPresent
            ? `Accepted ${cleanIgn} (${cleanIgn} is already listed in ${currentPool.squadName}).`
            : `Accepted ${cleanIgn} and automatically added to ${currentPool.squadName}.`,
        });
      } else {
        await updateDoc(doc(db, 'crewApplications', app.id), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        setBanner({
          type: 'ok',
          msg: `Application for ${app.ign} marked as ${nextStatus}.`,
        });
      }
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `crewApplications/${app.id}`,
      );
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteApplication = async (id: string) => {
    setBusyKey(`del-app-${id}`);
    setBanner(null);
    try {
      await deleteDoc(doc(db, 'crewApplications', id));
      setBanner({ type: 'ok', msg: 'Crew application deleted.' });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `crewApplications/${id}`,
      );
    } finally {
      setBusyKey(null);
    }
  };

  // --- Leadership Management ---
  const handleAddLeadership = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    const cleanIgn = leadIgn.trim().slice(0, 50);
    if (cleanIgn.length < 2) return;
    const nextItem: LeadershipMember = {
      id:
        cleanIgn
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || `leader-${Date.now()}`,
      ign: cleanIgn,
      title: leadTitle.trim().slice(0, 60) || 'Division Leader',
      roleDetail:
        leadRoleDetail.trim().slice(0, 180) ||
        'Assigned officer overseeing squad readiness and division discipline.',
      tier: leadTier,
      fbUrl: leadFb.trim().slice(0, 220) || undefined,
      displayOrder: leadership.length + 1,
    };
    setBusyKey('save-leadership');
    await onSaveLeadership([...leadership, nextItem]);
    setLeadIgn('');
    setLeadRoleDetail('');
    setLeadFb('');
    setBanner({ type: 'ok', msg: `Added ${cleanIgn} to Leadership.` });
    setBusyKey(null);
  };

  const handleDeleteLeadership = async (id: string) => {
    setBusyKey(`del-lead-${id}`);
    await onSaveLeadership(leadership.filter((l) => l.id !== id));
    setBanner({ type: 'ok', msg: 'Leadership entry removed.' });
    setBusyKey(null);
  };

  const handleResetLeadership = async () => {
    setBusyKey('reset-lead');
    await onSaveLeadership(DEFAULT_LEADERSHIP);
    setBanner({ type: 'ok', msg: 'Default leadership roster restored.' });
    setBusyKey(null);
  };

  // --- Tournament Management ---
  const handleAddTournament = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = tourneyName.trim().slice(0, 100);
    if (cleanName.length < 3) return;
    const item: Tournament = {
      id: `tourney-${Date.now()}`,
      name: cleanName,
      gameDivision: tourneyDiv.trim().slice(0, 60),
      format: tourneyFormat.trim().slice(0, 100),
      prizePool: tourneyPrize.trim().slice(0, 80),
      startDate: tourneyStart || '2026-12-20',
      endDate: tourneyEnd || tourneyStart || '2026-12-21',
      status: tourneyStatus,
      participatingSquad: tourneySquad.trim().slice(0, 60),
      placement: tourneyPlacement.trim().slice(0, 50) || 'Registered',
      summary: tourneySummary.trim().slice(0, 240),
      displayOrder: tournaments.length + 1,
    };
    setBusyKey('add-tourney');
    await onSaveTournaments([item, ...tournaments]);
    setTourneyName('');
    setTourneySummary('');
    setBanner({ type: 'ok', msg: `Tournament "${cleanName}" published.` });
    setBusyKey(null);
  };

  const handleCycleTourneyStatus = async (
    item: Tournament,
    nextStatus: Tournament['status'],
  ) => {
    setBusyKey(`tourney-${item.id}`);
    const next = tournaments.map((t) =>
      t.id === item.id ? { ...t, status: nextStatus } : t,
    );
    await onSaveTournaments(next);
    setBanner({
      type: 'ok',
      msg: `Updated ${item.name} to ${nextStatus}.`,
    });
    setBusyKey(null);
  };

  const handleDeleteTournament = async (id: string) => {
    setBusyKey(`del-tourney-${id}`);
    await onSaveTournaments(tournaments.filter((t) => t.id !== id));
    setBanner({ type: 'ok', msg: 'Tournament removed.' });
    setBusyKey(null);
  };

  // --- Announcements Management ---
  const handleAddNews = async (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = newsTitle.trim().slice(0, 120);
    if (cleanTitle.length < 3) return;
    const post: NewsPost = {
      id: `news-${Date.now()}`,
      title: cleanTitle,
      category: newsCategory,
      publishedAt: new Date().toISOString().slice(0, 10),
      authorIgn: newsAuthor.trim().slice(0, 50) || 'EVIL•CLAIR',
      summary: newsSummary.trim().slice(0, 220),
      body: newsBody.trim().slice(0, 2000) || newsSummary.trim(),
      pinned: newsPinned,
      displayOrder: 1,
    };
    const next = [
      post,
      ...news.map((n, idx) => ({ ...n, displayOrder: idx + 2 })),
    ];
    setBusyKey('add-news');
    await onSaveNews(next);
    setNewsTitle('');
    setNewsSummary('');
    setNewsBody('');
    setNewsPinned(false);
    setBanner({ type: 'ok', msg: `Published "${cleanTitle}".` });
    setBusyKey(null);
  };

  const handleTogglePinNews = async (post: NewsPost) => {
    const next = news.map((n) =>
      n.id === post.id ? { ...n, pinned: !n.pinned } : n,
    );
    await onSaveNews(next);
  };

  const handleDeleteNews = async (id: string) => {
    await onSaveNews(news.filter((n) => n.id !== id));
    setBanner({ type: 'ok', msg: 'Announcement deleted.' });
  };

  return (
    <main className="pb-24">
      <section className="border-b border-zinc-800 bg-[#0A0A0E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10">
          <button
            type="button"
            onClick={() => onNavigate('home', 'top')}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Evil Nation HQ
          </button>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono tracking-wider text-red-500 uppercase mb-2">
                Evil Nation Governance
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Admin Command Center
              </h1>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-xs text-zinc-400 truncate max-w-[220px]">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-zinc-700 text-zinc-200 rounded-md hover:border-zinc-500 hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer w-fit"
              >
                Sign in with Google
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        {!user ? (
          <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-8 max-w-xl">
            <h2 className="font-display text-2xl font-bold text-white mb-2">
              Sign In Required
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Sign in with one of the authorized Evil Nation admin Google
              accounts to manage scrimmages, crew applications, Teamfight
              rosters, leadership, tournaments, announcements, and Major
              Sponsors.
            </p>
            <button
              type="button"
              onClick={onSignIn}
              className="px-5 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
            >
              Continue with Google
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-8 max-w-xl">
            <div className="flex items-center gap-2.5 text-amber-400 mb-3">
              <CircleAlert className="w-5 h-5" />
              <h2 className="font-display text-2xl font-bold text-white">
                Standard Member Account
              </h2>
            </div>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Signed in as <strong className="text-zinc-200">{user.email}</strong>
              . This account can submit and manage its own pending scrimmage
              requests and crew applications, while full Admin Console controls
              are restricted to Evil Nation administrators.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('scrimmage')}
              className="px-5 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
            >
              Go to Scrimmage Schedule
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Admin KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4">
                <p className="text-xs text-zinc-400">Pending Scrimmages</p>
                <p className="font-display text-3xl font-bold text-white tabular-nums mt-1">
                  {pendingScrims}
                </p>
              </div>
              <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4">
                <p className="text-xs text-zinc-400">Pending Applications</p>
                <p className="font-display text-3xl font-bold text-white tabular-nums mt-1">
                  {pendingApps}
                </p>
              </div>
              <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4">
                <p className="text-xs text-zinc-400">Active Tournaments</p>
                <p className="font-display text-3xl font-bold text-white tabular-nums mt-1">
                  {tournaments.length}
                </p>
              </div>
              <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4">
                <p className="text-xs text-zinc-400">News Dispatches</p>
                <p className="font-display text-3xl font-bold text-white tabular-nums mt-1">
                  {news.length}
                </p>
              </div>
            </div>

            {/* Admin Nav Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1 bg-[#0F0F14] border border-zinc-800 rounded-md overflow-x-auto max-w-full">
                {(
                  [
                    { id: 'scrimmages', label: `Scrimmages (${scrimmages.length})` },
                    { id: 'applications', label: `Applications (${applications.length})` },
                    { id: 'rosters', label: 'Teams & Rosters' },
                    { id: 'leadership', label: 'Leadership' },
                    { id: 'tournaments', label: 'Tournaments' },
                    { id: 'announcements', label: 'Announcements' },
                    { id: 'sponsors', label: 'Sponsors' },
                    { id: 'access', label: 'Admin Access' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`px-3 py-2 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      tab === item.id
                        ? 'bg-red-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="px-3.5 py-2 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded-md hover:border-red-600 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Edit Gallery Portraits
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('achievements')}
                  className="px-3.5 py-2 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded-md hover:border-red-600 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Manage Victories
                </button>
                <div className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-medium whitespace-nowrap shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                  Verified Admin
                </div>
              </div>
            </div>

            {banner && (
              <div
                className={`flex items-center gap-2 p-3.5 rounded-md border text-xs ${
                  banner.type === 'ok'
                    ? 'bg-emerald-950/50 border-emerald-800/70 text-emerald-300'
                    : 'bg-red-950/50 border-red-800/70 text-red-300'
                }`}
              >
                {banner.type === 'ok' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <CircleAlert className="w-4 h-4 shrink-0" />
                )}
                <span>{banner.msg}</span>
              </div>
            )}

            {/* 1. Scrimmages */}
            {tab === 'scrimmages' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Scrimmage Queue & Approvals
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('scrimmage')}
                    className="px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
                  >
                    New Scrimmage Form
                  </button>
                </div>

                {scrimmages.length === 0 ? (
                  <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 text-sm text-zinc-400">
                    No scrimmages recorded yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {scrimmages.map((s) => (
                      <div
                        key={s.id}
                        className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                            <span className="font-mono tabular-nums">
                              {s.scheduleDate} · {s.scheduleTime}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="capitalize font-semibold text-zinc-200">
                              {s.status}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-red-400">
                              vs {s.evilSquad || 'SUPERTEAM'}
                            </span>
                          </div>
                          <p className="font-display text-xl font-bold text-white">
                            {s.crew} — {s.contactPersonName}
                          </p>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            Lineup: {s.lineup.join(', ')}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyKey === `scrim-${s.id}`}
                            onClick={() =>
                              void handleUpdateScrim(s.id, 'confirmed')
                            }
                            className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            disabled={busyKey === `scrim-${s.id}`}
                            onClick={() =>
                              void handleUpdateScrim(s.id, 'completed')
                            }
                            className="px-3 py-1.5 text-xs font-semibold bg-zinc-700 text-white rounded hover:bg-zinc-600 disabled:opacity-50 cursor-pointer"
                          >
                            Complete
                          </button>
                          <button
                            type="button"
                            disabled={busyKey === `scrim-${s.id}`}
                            onClick={() =>
                              void handleUpdateScrim(s.id, 'cancelled')
                            }
                            className="px-3 py-1.5 text-xs font-semibold border border-zinc-700 text-zinc-300 rounded hover:text-white disabled:opacity-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            disabled={busyKey === `del-scrim-${s.id}`}
                            onClick={() => void handleDeleteScrim(s.id)}
                            aria-label={`Delete scrimmage with ${s.crew}`}
                            className="px-2.5 py-1.5 text-xs font-medium text-red-400 hover:text-red-300 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 2. Applications */}
            {tab === 'applications' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Join Crew Recruitment Applications
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('join')}
                    className="px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
                  >
                    View Join Crew Page
                  </button>
                </div>

                {applications.length === 0 ? (
                  <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 text-sm text-zinc-400">
                    No Join Crew applications submitted yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <div
                        key={app.id}
                        className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 space-y-3"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 mb-1">
                              <span className="font-mono">
                                ID: {app.playerId}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{app.rank}</span>
                              <span aria-hidden="true">·</span>
                              <span>LVL {app.accountLevel}</span>
                              <span aria-hidden="true">·</span>
                              <span>Age {app.age}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-zinc-200">
                                {app.gender}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize font-semibold text-zinc-200">
                                {app.status}
                              </span>
                            </div>
                            <h3 className="font-display text-2xl font-bold text-white">
                              {app.ign}
                            </h3>
                            <p className="text-xs text-zinc-400 mt-0.5">
                              Roster target:{' '}
                              <span className="text-zinc-200 font-medium">
                                {app.gender === 'Female'
                                  ? 'TEAMFIGHT PLAYERS — GIRLS'
                                  : 'TEAMFIGHT PLAYERS — BOYS'}
                              </span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={busyKey === `app-${app.id}`}
                              onClick={() =>
                                void handleUpdateApplication(app, 'accepted')
                              }
                              className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                            >
                              {app.status === 'accepted'
                                ? 'Accepted · Sync Roster'
                                : 'Accept & Add to Roster'}
                            </button>
                            <button
                              type="button"
                              disabled={busyKey === `app-${app.id}`}
                              onClick={() =>
                                void handleUpdateApplication(app, 'declined')
                              }
                              className="px-3 py-1.5 text-xs font-semibold border border-zinc-700 text-zinc-300 rounded hover:text-white disabled:opacity-50 cursor-pointer"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              disabled={busyKey === `del-app-${app.id}`}
                              onClick={() =>
                                void handleDeleteApplication(app.id)
                              }
                              aria-label={`Delete application from ${app.ign}`}
                              className="px-2.5 py-1.5 text-xs font-medium text-red-400 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-zinc-800/80 text-xs">
                          <div>
                            <p className="text-zinc-500">Playstyle</p>
                            <p className="text-zinc-200 font-medium">
                              {app.playstyle}
                            </p>
                          </div>
                          <div>
                            <p className="text-zinc-500">Availability</p>
                            <p className="text-zinc-200 font-medium">
                              {app.availability}
                            </p>
                          </div>
                          <div>
                            <p className="text-zinc-500">Comms / CN</p>
                            <p className="text-zinc-200 font-medium">
                              Discord {app.hasDiscord ? 'Yes' : 'No'} · Mic{' '}
                              {app.withMic ? 'Yes' : 'No'} · CN{' '}
                              {app.cnAvailability ? 'Yes' : 'No'}
                            </p>
                          </div>
                          <div>
                            <p className="text-zinc-500">Facebook</p>
                            <a
                              href={app.facebookLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 font-medium"
                            >
                              <span>Profile</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. Teams & Rosters */}
            {tab === 'rosters' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-white">
                      Teamfight Squads & Player Pools
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Sync the official screenshot roster to Firestore or
                      add/remove players per squad.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyKey === 'seed-rosters'}
                    onClick={() => void syncDefaultRosters()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Sync Official Screenshot Roster
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[...rosters]
                    .sort((a, b) => a.displayOrder - b.displayOrder)
                    .map((roster) => (
                      <div
                        key={roster.id}
                        className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                          <h3 className="font-display text-xl font-bold text-white">
                            {roster.squadName}
                          </h3>
                          <span className="font-mono text-xs text-zinc-400 tabular-nums">
                            {roster.players.length} Players
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={50}
                            value={ignInputs[roster.id] || ''}
                            onChange={(e) =>
                              setIgnInputs((prev) => ({
                                ...prev,
                                [roster.id]: e.target.value,
                              }))
                            }
                            placeholder="Add IGN (e.g. EVIL•PLAYER)"
                            className="flex-1 px-3 py-1.5 text-xs bg-[#09090C] border border-zinc-800 rounded text-white placeholder:text-zinc-600 focus:outline-none focus:border-red-600"
                          />
                          <button
                            type="button"
                            disabled={busyKey === `add-${roster.id}`}
                            onClick={() =>
                              void handleAddPlayerToRoster(roster)
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </button>
                        </div>

                        <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                          {roster.players.map((player, idx) => (
                            <div
                              key={`${roster.id}-${idx}-${player}`}
                              className="flex items-center justify-between px-3 py-1.5 rounded bg-[#09090C] border border-zinc-800/70 text-xs"
                            >
                              <span className="text-zinc-200 font-medium">
                                {player}
                              </span>
                              <button
                                type="button"
                                disabled={
                                  busyKey === `rm-${roster.id}-${idx}`
                                }
                                onClick={() =>
                                  void handleRemovePlayerFromRoster(
                                    roster,
                                    idx,
                                  )
                                }
                                aria-label={`Remove ${player} from ${roster.squadName}`}
                                className="text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* 4. Leadership */}
            {tab === 'leadership' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-white">
                      Command & Officer Roster ({leadership.length})
                    </h2>
                    <button
                      type="button"
                      disabled={busyKey === 'reset-lead'}
                      onClick={() => void handleResetLeadership()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded hover:border-zinc-500 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Restore Defaults
                    </button>
                  </div>

                  <div className="space-y-3">
                    {[...leadership]
                      .sort((a, b) => a.displayOrder - b.displayOrder)
                      .map((l) => (
                        <div
                          key={l.id}
                          className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4 flex items-start justify-between gap-4"
                        >
                          <div>
                            <p className="text-xs text-red-400 font-medium uppercase">
                              {l.tier} · {l.title}
                            </p>
                            <h3 className="font-display text-xl font-bold text-white">
                              {l.ign}
                            </h3>
                            <p className="text-xs text-zinc-400 mt-1">
                              {l.roleDetail}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleDeleteLeadership(l.id)}
                            aria-label={`Remove ${l.ign}`}
                            className="text-zinc-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="lg:col-span-5 border border-zinc-800 bg-[#0F0F14] rounded-lg p-5">
                  <h3 className="font-display text-xl font-bold text-white mb-4">
                    Add Leadership Officer
                  </h3>
                  <form
                    onSubmit={(e) => void handleAddLeadership(e)}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        IGN / Name
                      </label>
                      <input
                        type="text"
                        required
                        value={leadIgn}
                        onChange={(e) => setLeadIgn(e.target.value)}
                        placeholder="e.g. EVIL•OFFICER"
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        Command Tier
                      </label>
                      <select
                        value={leadTier}
                        onChange={(e) =>
                          setLeadTier(e.target.value as LeadershipTier)
                        }
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      >
                        <option value="executive">Executive Command</option>
                        <option value="division">Division Leader</option>
                        <option value="moderator">Moderator</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        Role Title
                      </label>
                      <input
                        type="text"
                        required
                        value={leadTitle}
                        onChange={(e) => setLeadTitle(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        Responsibilities
                      </label>
                      <textarea
                        rows={2}
                        value={leadRoleDetail}
                        onChange={(e) => setLeadRoleDetail(e.target.value)}
                        placeholder="Scope of leadership duties"
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        Facebook Link (Optional)
                      </label>
                      <input
                        type="url"
                        value={leadFb}
                        onChange={(e) => setLeadFb(e.target.value)}
                        placeholder="https://www.facebook.com/..."
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busyKey === 'save-leadership'}
                      className="w-full py-2 text-sm font-semibold bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                    >
                      Save Officer
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 5. Tournaments */}
            {tab === 'tournaments' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Managed Tournaments ({tournaments.length})
                  </h2>
                  {tournaments.map((t) => (
                    <div
                      key={t.id}
                      className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-xs text-red-400 font-medium">
                            {t.gameDivision} · {t.startDate}
                          </p>
                          <h3 className="font-display text-xl font-bold text-white">
                            {t.name}
                          </h3>
                          <p className="text-xs text-zinc-400 mt-1">
                            {t.participatingSquad} · {t.placement}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDeleteTournament(t.id)}
                          className="text-zinc-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800/80">
                        {(['upcoming', 'ongoing', 'completed'] as const).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() =>
                                void handleCycleTourneyStatus(t, st)
                              }
                              className={`px-3 py-1 text-xs font-semibold rounded capitalize cursor-pointer ${
                                t.status === st
                                  ? 'bg-red-600 text-white'
                                  : 'bg-[#09090C] border border-zinc-800 text-zinc-400 hover:text-white'
                              }`}
                            >
                              {st}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-5 border border-zinc-800 bg-[#0F0F14] rounded-lg p-5">
                  <h3 className="font-display text-xl font-bold text-white mb-4">
                    Create Tournament
                  </h3>
                  <form
                    onSubmit={(e) => void handleAddTournament(e)}
                    className="space-y-3"
                  >
                    <input
                      type="text"
                      required
                      value={tourneyName}
                      onChange={(e) => setTourneyName(e.target.value)}
                      placeholder="Tournament Name"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <input
                      type="text"
                      required
                      value={tourneyDiv}
                      onChange={(e) => setTourneyDiv(e.target.value)}
                      placeholder="Division"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={tourneyStart}
                        onChange={(e) => setTourneyStart(e.target.value)}
                        className="px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      />
                      <input
                        type="date"
                        value={tourneyEnd}
                        onChange={(e) => setTourneyEnd(e.target.value)}
                        className="px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      />
                    </div>
                    <select
                      value={tourneyStatus}
                      onChange={(e) =>
                        setTourneyStatus(
                          e.target.value as Tournament['status'],
                        )
                      }
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                    </select>
                    <input
                      type="text"
                      value={tourneySquad}
                      onChange={(e) => setTourneySquad(e.target.value)}
                      placeholder="Participating Squad"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <input
                      type="text"
                      value={tourneyFormat}
                      onChange={(e) => setTourneyFormat(e.target.value)}
                      placeholder="Format (e.g. 6-Game Set)"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <input
                      type="text"
                      value={tourneyPrize}
                      onChange={(e) => setTourneyPrize(e.target.value)}
                      placeholder="Prize Pool / Backing"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <input
                      type="text"
                      value={tourneyPlacement}
                      onChange={(e) => setTourneyPlacement(e.target.value)}
                      placeholder="Standing / Placement"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <textarea
                      rows={2}
                      value={tourneySummary}
                      onChange={(e) => setTourneySummary(e.target.value)}
                      placeholder="Tournament briefing summary"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <button
                      type="submit"
                      disabled={busyKey === 'add-tourney'}
                      className="w-full py-2 text-sm font-semibold bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                    >
                      Publish Tournament
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 6. Announcements / News */}
            {tab === 'announcements' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-2xl font-bold text-white">
                    Published Announcements ({news.length})
                  </h2>
                  {news.map((post) => (
                    <div
                      key={post.id}
                      className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4 flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-xs text-red-400 font-medium">
                          {post.category} · {post.publishedAt} ·{' '}
                          {post.authorIgn}
                        </p>
                        <h3 className="font-display text-xl font-bold text-white mt-0.5">
                          {post.title}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-1">
                          {post.summary}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleTogglePinNews(post)}
                          aria-label="Toggle pinned announcement"
                          className={`p-1.5 rounded border cursor-pointer ${
                            post.pinned
                              ? 'border-amber-500 text-amber-400'
                              : 'border-zinc-800 text-zinc-500 hover:text-zinc-200'
                          }`}
                        >
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteNews(post.id)}
                          aria-label={`Delete ${post.title}`}
                          className="text-zinc-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lg:col-span-5 border border-zinc-800 bg-[#0F0F14] rounded-lg p-5">
                  <h3 className="font-display text-xl font-bold text-white mb-4">
                    Publish Announcement
                  </h3>
                  <form
                    onSubmit={(e) => void handleAddNews(e)}
                    className="space-y-3"
                  >
                    <input
                      type="text"
                      required
                      value={newsTitle}
                      onChange={(e) => setNewsTitle(e.target.value)}
                      placeholder="Announcement Headline"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={newsCategory}
                        onChange={(e) =>
                          setNewsCategory(e.target.value as NewsCategory)
                        }
                        className="px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      >
                        <option value="Announcement">Announcement</option>
                        <option value="Roster">Roster</option>
                        <option value="Match Recap">Match Recap</option>
                        <option value="Event">Event</option>
                      </select>
                      <input
                        type="text"
                        value={newsAuthor}
                        onChange={(e) => setNewsAuthor(e.target.value)}
                        placeholder="Author IGN"
                        className="px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={newsSummary}
                      onChange={(e) => setNewsSummary(e.target.value)}
                      placeholder="Short summary for News cards"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <textarea
                      rows={4}
                      value={newsBody}
                      onChange={(e) => setNewsBody(e.target.value)}
                      placeholder="Full announcement body"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white"
                    />
                    <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newsPinned}
                        onChange={(e) => setNewsPinned(e.target.checked)}
                        className="accent-red-600"
                      />
                      Pin this announcement to the top
                    </label>
                    <button
                      type="submit"
                      disabled={busyKey === 'add-news'}
                      className="w-full py-2 text-sm font-semibold bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                    >
                      Publish Dispatch
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 7. Sponsors */}
            {tab === 'sponsors' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-white">
                      Active Major Sponsors
                    </h2>
                    <button
                      type="button"
                      disabled={busyKey === 'seed-sponsors'}
                      onClick={() => void syncDefaultSponsors()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded hover:border-zinc-500 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Initialize Defaults
                    </button>
                  </div>

                  {sponsors
                    .filter((s) => s.name.trim().toUpperCase() !== 'EVIL NONE')
                    .map((s) => (
                      <div
                        key={s.id}
                        className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-4 flex items-start justify-between gap-4"
                      >
                        <div>
                          <p className="text-xs text-red-400 font-medium">
                            {s.tier}
                          </p>
                          <h3 className="font-display text-xl font-bold text-white">
                            {s.name}
                          </h3>
                          <p className="text-xs text-zinc-400 mt-1">
                            {s.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={busyKey === `del-sponsor-${s.id}`}
                          onClick={() => void handleDeleteSponsor(s.id)}
                          aria-label={`Delete ${s.name}`}
                          className="text-zinc-500 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                </div>

                <div className="lg:col-span-5 border border-zinc-800 bg-[#0F0F14] rounded-lg p-5">
                  <h3 className="font-display text-xl font-bold text-white mb-4">
                    Add Major Sponsor
                  </h3>
                  <form
                    onSubmit={(e) => void handleAddSponsor(e)}
                    className="space-y-3"
                  >
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        Sponsor Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={sponsorName}
                        onChange={(e) => setSponsorName(e.target.value)}
                        placeholder="Sponsor or partner name"
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        Tier Label
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={sponsorTier}
                        onChange={(e) => setSponsorTier(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        maxLength={200}
                        value={sponsorDesc}
                        onChange={(e) => setSponsorDesc(e.target.value)}
                        placeholder="Short sponsor support note"
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-300 mb-1">
                        Link (Optional)
                      </label>
                      <input
                        type="url"
                        maxLength={220}
                        value={sponsorLink}
                        onChange={(e) => setSponsorLink(e.target.value)}
                        placeholder="https://www.facebook.com/..."
                        className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded text-white focus:outline-none focus:border-red-600"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busyKey === 'add-sponsor'}
                      className="w-full py-2 text-sm font-semibold bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 cursor-pointer"
                    >
                      Save Sponsor
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 8. Admin Access List */}
            {tab === 'access' && (
              <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6">
                <div className="flex items-center gap-2.5 mb-2">
                  <UserCheck className="w-5 h-5 text-red-500" />
                  <h2 className="font-display text-2xl font-bold text-white">
                    Authorized Evil Nation Admin Accounts
                  </h2>
                </div>
                <p className="text-xs text-zinc-400 mb-5">
                  All accounts below have full verified admin access to manage
                  Scrimmages, Crew Applications, Teamfight Rosters, Leadership,
                  Tournaments, Announcements, and Major Sponsors.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ADMIN_EMAILS.map((email) => (
                    <div
                      key={email}
                      className="flex items-center justify-between px-4 py-3 rounded bg-[#09090C] border border-zinc-800 text-sm"
                    >
                      <span className="font-mono text-xs text-zinc-200 truncate pr-3">
                        {email}
                      </span>
                      <span className="text-xs text-emerald-400 font-medium shrink-0">
                        Admin
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
