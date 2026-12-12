import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { AboutPage } from './components/AboutPage';
import { AdminConsolePage } from './components/AdminConsolePage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { JoinCrewPage } from './components/JoinCrewPage';
import { LeadershipPage } from './components/LeadershipPage';
import { Navbar } from './components/Navbar';
import { NewsPage } from './components/NewsPage';
import { PlayersGalleryPage } from './components/PlayersGalleryPage';
import { ScrimmagePage } from './components/ScrimmagePage';
import { TeamsPage } from './components/TeamsPage';
import { TournamentsAchievementsPage } from './components/TournamentsAchievementsPage';
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_LEADERSHIP,
  DEFAULT_NEWS,
  DEFAULT_ROSTERS,
  DEFAULT_SPONSORS,
  DEFAULT_TOURNAMENTS,
  isAdminUser,
} from './data/evilNationDefaults';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import type {
  Achievement,
  CrewApplication,
  GalleryPhoto,
  LeadershipMember,
  NewsPost,
  PageId,
  Scrimmage,
  Sponsor,
  TeamfightRoster,
  Tournament,
} from './types';

function resolveInitialPage(): PageId {
  if (typeof window === 'undefined') return 'home';
  switch (window.location.hash) {
    case '#leadership':
      return 'leadership';
    case '#teams':
      return 'teams';
    case '#players':
      return 'players';
    case '#gallery':
      return 'gallery';
    case '#achievements':
      return 'achievements';
    case '#tournaments':
      return 'tournaments';
    case '#news':
      return 'news';
    case '#scrimmage-schedule':
      return 'scrimmage';
    case '#join-crew':
      return 'join';
    case '#about':
      return 'about';
    case '#admin':
      return 'admin';
    default:
      return 'home';
  }
}

const HASH_BY_PAGE: Record<PageId, string> = {
  home: '#top',
  leadership: '#leadership',
  teams: '#teams',
  players: '#players',
  gallery: '#gallery',
  scrimmage: '#scrimmage-schedule',
  tournaments: '#tournaments',
  achievements: '#achievements',
  news: '#news',
  join: '#join-crew',
  about: '#about',
  admin: '#admin',
};

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function EvilNationApp() {
  const [page, setPage] = useState<PageId>(resolveInitialPage);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');

  const [scrimmages, setScrimmages] = useState<Scrimmage[]>([]);
  const [scrimLoading, setScrimLoading] = useState(true);
  const [applications, setApplications] = useState<CrewApplication[]>([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [rosters, setRosters] = useState<TeamfightRoster[]>(DEFAULT_ROSTERS);
  const [sponsors, setSponsors] = useState<Sponsor[]>(DEFAULT_SPONSORS);
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [achievements, setAchievements] =
    useState<Achievement[]>(DEFAULT_ACHIEVEMENTS);

  const [leadership, setLeadership] = useState<LeadershipMember[]>(() =>
    readLocalJson('evilnation_leadership_v1', DEFAULT_LEADERSHIP),
  );
  const [tournaments, setTournaments] = useState<Tournament[]>(() =>
    readLocalJson('evilnation_tournaments_v1', DEFAULT_TOURNAMENTS),
  );
  const [news, setNews] = useState<NewsPost[]>(() =>
    readLocalJson('evilnation_news_v1', DEFAULT_NEWS),
  );

  const isAdmin = isAdminUser(user?.email, user?.emailVerified);

  useEffect(() => {
    return onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
  }, []);

  // Live Firestore: Scrimmages
  useEffect(() => {
    if (!authReady) return;
    const q = query(
      collection(db, 'scrimmages'),
      where('status', 'in', ['pending', 'confirmed', 'completed', 'cancelled']),
      limit(50),
    );
    return onSnapshot(
      q,
      (snap) => {
        const list: Scrimmage[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            crew: String(data.crew || ''),
            contactPersonName: String(data.contactPersonName || ''),
            contactPersonFb: String(data.contactPersonFb || ''),
            scheduleDate: String(data.scheduleDate || ''),
            scheduleTime: String(data.scheduleTime || ''),
            lineup: Array.isArray(data.lineup) ? data.lineup.map(String) : [],
            evilSquad: String(data.evilSquad || 'SUPERTEAM'),
            maps: String(data.maps || ''),
            rulesAgreed: !!data.rulesAgreed,
            status: (data.status as Scrimmage['status']) || 'pending',
            notes: String(data.notes || ''),
            createdByUid: String(data.createdByUid || ''),
          };
        });
        setScrimmages(list);
        setScrimLoading(false);
      },
      (err) => {
        setScrimLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'scrimmages');
      },
    );
  }, [authReady]);

  // Live Firestore: Teamfight Rosters
  useEffect(() => {
    if (!authReady) return;
    const q = query(
      collection(db, 'teamfightRosters'),
      where('category', 'in', ['pool', 'squad']),
      limit(20),
    );
    return onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setRosters(DEFAULT_ROSTERS);
          return;
        }
        const merged = new Map(DEFAULT_ROSTERS.map((r) => [r.id, r]));
        for (const d of snap.docs) {
          const data = d.data();
          merged.set(d.id, {
            id: d.id,
            squadName: String(data.squadName || d.id),
            category: data.category === 'pool' ? 'pool' : 'squad',
            displayOrder:
              typeof data.displayOrder === 'number' ? data.displayOrder : 99,
            players: Array.isArray(data.players)
              ? data.players.map(String)
              : [],
          });
        }
        setRosters(Array.from(merged.values()));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'teamfightRosters');
      },
    );
  }, [authReady]);

  // Live Firestore: Sponsors
  useEffect(() => {
    if (!authReady) return;
    const q = query(
      collection(db, 'sponsors'),
      where('isActive', '==', true),
      limit(25),
    );
    return onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setSponsors(DEFAULT_SPONSORS);
          return;
        }
        const list = snap.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              tier: String(data.tier || 'Major Sponsor'),
              description: String(data.description || ''),
              link: String(data.link || ''),
              displayOrder:
                typeof data.displayOrder === 'number' ? data.displayOrder : 99,
              isActive: !!data.isActive,
            };
          })
          .filter((s) => s.name.trim().toUpperCase() !== 'EVIL NONE');
        setSponsors(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'sponsors');
      },
    );
  }, [authReady]);

  // Live Firestore: Member Gallery
  useEffect(() => {
    if (!authReady) return;
    const q = query(
      collection(db, 'memberGallery'),
      where('roleGroup', 'in', [
        'founder',
        'leadership',
        'division',
        'moderator',
        'boys',
        'girls',
      ]),
      limit(100),
    );
    return onSnapshot(
      q,
      (snap) => {
        const list: GalleryPhoto[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ign: String(data.ign || ''),
            roleGroup:
              (data.roleGroup as GalleryPhoto['roleGroup']) || 'boys',
            roleLabel: String(data.roleLabel || ''),
            imageUrl: String(data.imageUrl || ''),
            caption: String(data.caption || ''),
            displayOrder:
              typeof data.displayOrder === 'number' ? data.displayOrder : 99,
          };
        });
        setPhotos(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'memberGallery');
      },
    );
  }, [authReady]);

  // Live Firestore: Crew Applications
  useEffect(() => {
    if (!authReady) return;
    if (!user || !user.emailVerified) {
      setApplications([]);
      setAppsLoading(false);
      return;
    }
    setAppsLoading(true);
    const q = isAdmin
      ? query(
          collection(db, 'crewApplications'),
          where('status', 'in', ['pending', 'accepted', 'declined']),
          limit(50),
        )
      : query(
          collection(db, 'crewApplications'),
          where('createdByUid', '==', user.uid),
          limit(20),
        );
    return onSnapshot(
      q,
      (snap) => {
        const list: CrewApplication[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            ign: String(data.ign || ''),
            playerId: String(data.playerId || ''),
            rank: String(data.rank || ''),
            facebookLink: String(data.facebookLink || ''),
            age: typeof data.age === 'number' ? data.age : 18,
            gender: data.gender === 'Female' ? 'Female' : 'Male',
            playstyle:
              (data.playstyle as CrewApplication['playstyle']) || 'TEAMFIGHT',
            availability:
              (data.availability as CrewApplication['availability']) ||
              'EVERYDAY',
            formerCrew: String(data.formerCrew || 'None'),
            accountLevel:
              typeof data.accountLevel === 'number' ? data.accountLevel : 1,
            hasDiscord: !!data.hasDiscord,
            withMic: !!data.withMic,
            accountViolations: !!data.accountViolations,
            cnAvailability: !!data.cnAvailability,
            status: (data.status as CrewApplication['status']) || 'pending',
            adminNotes: String(data.adminNotes || ''),
            createdByUid: String(data.createdByUid || ''),
          };
        });
        setApplications(list);
        setAppsLoading(false);
      },
      (err) => {
        setAppsLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'crewApplications');
      },
    );
  }, [authReady, user, isAdmin]);

  // Live Firestore: Achievements
  useEffect(() => {
    if (!authReady) return;
    const q = query(
      collection(db, 'achievements'),
      where('displayOrder', '>=', 0),
      limit(60),
    );
    return onSnapshot(
      q,
      (snap) => {
        const merged = new Map(DEFAULT_ACHIEVEMENTS.map((a) => [a.id, a]));
        for (const d of snap.docs) {
          const data = d.data();
          const rawUrl = String(data.imageUrl || '');
          const normalizedUrl = rawUrl.startsWith('/assets/aistudio/teams/')
            ? rawUrl
                .replace('/assets/aistudio/teams/', '/src/assets/images/teams/')
                .replace(/\.png$/i, '.jpg')
            : rawUrl;
          merged.set(d.id, {
            id: d.id,
            title: String(data.title || ''),
            opponentCrew: String(data.opponentCrew || ''),
            teamScore: String(data.teamScore || ''),
            roundsScore: String(data.roundsScore || ''),
            mvpIgn: String(data.mvpIgn || ''),
            mvpStats: String(data.mvpStats || ''),
            matchDate: String(data.matchDate || ''),
            lineup: Array.isArray(data.lineup) ? data.lineup.map(String) : [],
            imageUrl: normalizedUrl,
            displayOrder:
              typeof data.displayOrder === 'number' ? data.displayOrder : 99,
          });
        }
        setAchievements(Array.from(merged.values()));
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'achievements');
      },
    );
  }, [authReady]);

  // Optional Firestore sync for new orgConfig collections (gracefully falls back if rules are not yet updated on evilnation-clan)
  useEffect(() => {
    if (!authReady) return;
    const q = query(
      collection(db, 'orgContent'),
      where('kind', 'in', ['leadership', 'tournaments', 'news']),
      limit(10),
    );
    return onSnapshot(
      q,
      (snap) => {
        for (const d of snap.docs) {
          const data = d.data();
          if (d.id === 'leadership' && Array.isArray(data.items)) {
            setLeadership(data.items as LeadershipMember[]);
          }
          if (d.id === 'tournaments' && Array.isArray(data.items)) {
            setTournaments(data.items as Tournament[]);
          }
          if (d.id === 'news' && Array.isArray(data.items)) {
            setNews(data.items as NewsPost[]);
          }
        }
      },
      () => {
        // Fallback silently to localStorage/defaults if evilnation-clan rules don't expose orgContent yet
      },
    );
  }, [authReady]);

  const handleSaveLeadership = useCallback(
    async (next: LeadershipMember[]) => {
      setLeadership(next);
      try {
        window.localStorage.setItem(
          'evilnation_leadership_v1',
          JSON.stringify(next),
        );
      } catch {
        // ignore storage quota
      }
      if (user && isAdmin) {
        try {
          await setDoc(doc(db, 'orgContent', 'leadership'), {
            kind: 'leadership',
            items: next,
            updatedByUid: user.uid,
          });
        } catch {
          // Graceful fallback if deployed rules on evilnation-clan don't include orgContent yet
        }
      }
    },
    [user, isAdmin],
  );

  const handleSaveTournaments = useCallback(
    async (next: Tournament[]) => {
      setTournaments(next);
      try {
        window.localStorage.setItem(
          'evilnation_tournaments_v1',
          JSON.stringify(next),
        );
      } catch {
        // ignore storage quota
      }
      if (user && isAdmin) {
        try {
          await setDoc(doc(db, 'orgContent', 'tournaments'), {
            kind: 'tournaments',
            items: next,
            updatedByUid: user.uid,
          });
        } catch {
          // Graceful fallback
        }
      }
    },
    [user, isAdmin],
  );

  const handleSaveNews = useCallback(
    async (next: NewsPost[]) => {
      setNews(next);
      try {
        window.localStorage.setItem('evilnation_news_v1', JSON.stringify(next));
      } catch {
        // ignore storage quota
      }
      if (user && isAdmin) {
        try {
          await setDoc(doc(db, 'orgContent', 'news'), {
            kind: 'news',
            items: next,
            updatedByUid: user.uid,
          });
        } catch {
          // Graceful fallback
        }
      }
    },
    [user, isAdmin],
  );

  const navigate = useCallback((nextPage: PageId, anchor?: string) => {
    setPage(nextPage);
    if (nextPage !== 'home') {
      window.history.replaceState(null, '', HASH_BY_PAGE[nextPage]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const hash = anchor ? `#${anchor}` : '#top';
    window.history.replaceState(null, '', hash);
    if (anchor) {
      window.setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSignIn = useCallback(async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError('');
    await signOut(auth);
  }, []);

  const totalPoolPlayers = useMemo(() => {
    const boys = rosters.find((r) => r.id === 'pool-boys')?.players.length ?? 22;
    const girls =
      rosters.find((r) => r.id === 'pool-girls')?.players.length ?? 7;
    return boys + girls;
  }, [rosters]);

  const totalSquads = useMemo(
    () => rosters.filter((r) => r.category === 'squad').length,
    [rosters],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#060608] text-zinc-100">
      <Navbar
        activePage={page}
        onNavigate={navigate}
        user={user}
        isAdmin={isAdmin}
        onSignIn={() => void handleSignIn()}
      />

      {authError && (
        <div className="bg-red-950/70 border-b border-red-800/70 px-4 py-2.5 text-center text-xs text-red-200">
          {authError}
        </div>
      )}

      <div className="flex-1">
        {page === 'home' && (
          <HomePage
            rosters={rosters}
            sponsors={sponsors}
            achievements={achievements}
            leadership={leadership}
            tournaments={tournaments}
            news={news}
            scrimmages={scrimmages}
            photos={photos}
            onNavigate={navigate}
          />
        )}
        {page === 'leadership' && (
          <LeadershipPage
            leadership={leadership}
            photos={photos}
            onNavigate={navigate}
          />
        )}
        {page === 'teams' && (
          <TeamsPage
            rosters={rosters}
            photos={photos}
            achievements={achievements}
            onNavigate={navigate}
          />
        )}
        {(page === 'players' || page === 'gallery') && (
          <PlayersGalleryPage
            key={page}
            rosters={rosters}
            leadership={leadership}
            photos={photos}
            achievements={achievements}
            user={user}
            isAdmin={isAdmin}
            initialMode={page === 'gallery' ? 'gallery' : 'players'}
            onNavigate={navigate}
          />
        )}
        {page === 'scrimmage' && (
          <ScrimmagePage
            scrimmages={scrimmages}
            loading={scrimLoading}
            user={user}
            isAdmin={isAdmin}
            onSignIn={() => void handleSignIn()}
            onNavigate={navigate}
          />
        )}
        {(page === 'tournaments' || page === 'achievements') && (
          <TournamentsAchievementsPage
            tournaments={tournaments}
            achievements={achievements}
            user={user}
            isAdmin={isAdmin}
            initialSection={
              page === 'achievements' ? 'achievements' : 'tournaments'
            }
            onNavigate={navigate}
          />
        )}
        {page === 'news' && (
          <NewsPage news={news} isAdmin={isAdmin} onNavigate={navigate} />
        )}
        {page === 'join' && (
          <JoinCrewPage
            applications={applications}
            loading={appsLoading}
            user={user}
            onSignIn={() => void handleSignIn()}
            onNavigate={navigate}
          />
        )}
        {page === 'about' && (
          <AboutPage
            totalPlayers={totalPoolPlayers}
            totalSquads={totalSquads}
            totalAchievements={achievements.length}
            onNavigate={navigate}
          />
        )}
        {page === 'admin' && (
          <AdminConsolePage
            user={user}
            isAdmin={isAdmin}
            scrimmages={scrimmages}
            applications={applications}
            rosters={rosters}
            sponsors={sponsors}
            leadership={leadership}
            tournaments={tournaments}
            news={news}
            onSaveLeadership={handleSaveLeadership}
            onSaveTournaments={handleSaveTournaments}
            onSaveNews={handleSaveNews}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onNavigate={navigate}
          />
        )}
      </div>

      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <EvilNationApp />
    </ErrorBoundary>
  );
}
