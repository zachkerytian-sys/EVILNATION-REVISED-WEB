import { useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleAlert,
  CircleX,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  EVIL_SQUAD_OPTIONS,
  FIGHTING_FIELD_MAPS,
  SCRIMMAGE_MAP_SUMMARY,
  SCRIMMAGE_RULES,
} from '../data/evilNationDefaults';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { PageId, Scrimmage } from '../types';

interface ScrimmagePageProps {
  scrimmages: Scrimmage[];
  loading: boolean;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onNavigate: (page: PageId, anchor?: string) => void;
}

const FB_URL_REGEX = /^https:\/\/(www\.|m\.|web\.)?(facebook\.com|fb\.com)\/.+$/;
const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export function ScrimmagePage({
  scrimmages,
  loading,
  user,
  isAdmin,
  onSignIn,
  onNavigate,
}: ScrimmagePageProps) {
  const [brokenMaps, setBrokenMaps] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<'confirmed' | 'completed' | 'all'>(
    'confirmed',
  );
  const [crew, setCrew] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactFb, setContactFb] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('20:00 PHT');
  const [evilSquad, setEvilSquad] = useState('SUPERTEAM');
  const [lineupRaw, setLineupRaw] = useState('');
  const [notes, setNotes] = useState('');
  const [rulesAgreed, setRulesAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formErr, setFormErr] = useState('');
  const [formOk, setFormOk] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedRules, setCopiedRules] = useState(false);

  const visibleMatches = useMemo(() => {
    const approved = scrimmages
      .filter((s) => s.status === 'confirmed' || s.status === 'completed')
      .sort((a, b) =>
        `${a.scheduleDate} ${a.scheduleTime}`.localeCompare(
          `${b.scheduleDate} ${b.scheduleTime}`,
        ),
      );
    if (filter === 'all') return approved;
    return approved.filter((s) => s.status === filter);
  }, [scrimmages, filter]);

  const userPending = useMemo(
    () =>
      user
        ? scrimmages.filter(
            (s) => s.status === 'pending' && s.createdByUid === user.uid,
          )
        : [],
    [scrimmages, user],
  );

  const totalPendingCount = useMemo(
    () => scrimmages.filter((s) => s.status === 'pending').length,
    [scrimmages],
  );

  const parseLineup = (raw: string): string[] =>
    raw
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)
      .slice(0, 8)
      .map((s) => s.slice(0, 50));

  const handleCopyRules = async () => {
    const text = [
      'EVIL NATION — OFFICIAL FIGHTING FIELD SCRIMMAGE PROTOCOL',
      `Maps: ${SCRIMMAGE_MAP_SUMMARY} (6 Games Total)`,
      '',
      ...SCRIMMAGE_RULES.map((r, i) => `${i + 1}. ${r}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedRules(true);
      window.setTimeout(() => setCopiedRules(false), 2200);
    } catch {
      setCopiedRules(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormErr('');
    setFormOk('');

    if (!user || !user.emailVerified) {
      setFormErr(
        'Please sign in with Google before submitting a scrimmage request.',
      );
      return;
    }

    const cleanCrew = crew.trim().slice(0, 80);
    const cleanContact = contactName.trim().slice(0, 80);
    const cleanFb = contactFb.trim().slice(0, 220);
    const cleanDate = scheduleDate.trim();
    const cleanTime = scheduleTime.trim().slice(0, 30);
    const cleanNotes = notes.trim().slice(0, 250);
    const lineup = parseLineup(lineupRaw);

    if (cleanCrew.length < 2) {
      setFormErr('Crew name must be at least 2 characters.');
      return;
    }
    if (cleanContact.length < 2) {
      setFormErr('Contact person name must be at least 2 characters.');
      return;
    }
    if (!FB_URL_REGEX.test(cleanFb)) {
      setFormErr(
        'Contact person Facebook link must start with https://facebook.com/ or https://www.facebook.com/.',
      );
      return;
    }
    if (!DATE_REGEX.test(cleanDate)) {
      setFormErr('Please select a valid schedule date.');
      return;
    }
    if (cleanTime.length < 3) {
      setFormErr('Please enter a valid schedule time (e.g., 20:00 PHT).');
      return;
    }
    if (lineup.length < 1) {
      setFormErr(
        'Enter at least 1 player in your team lineup (comma or line separated, up to 8 players).',
      );
      return;
    }
    if (!rulesAgreed) {
      setFormErr(
        'You must agree to all Fighting Field scrimmage rules before booking.',
      );
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'scrimmages'), {
        crew: cleanCrew,
        contactPersonName: cleanContact,
        contactPersonFb: cleanFb,
        scheduleDate: cleanDate,
        scheduleTime: cleanTime,
        lineup,
        evilSquad: evilSquad || 'SUPERTEAM',
        maps: SCRIMMAGE_MAP_SUMMARY,
        rulesAgreed: true,
        status: 'pending',
        notes: cleanNotes,
        createdByUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCrew('');
      setContactName('');
      setContactFb('');
      setScheduleDate('');
      setScheduleTime('20:00 PHT');
      setEvilSquad('SUPERTEAM');
      setLineupRaw('');
      setNotes('');
      setRulesAgreed(false);
      setFormOk(
        'Scrimmage request submitted as Pending. It will appear on Scheduled Matches once confirmed by an Evil Nation admin.',
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'scrimmages');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (
    scrim: Scrimmage,
    nextStatus: Scrimmage['status'],
  ) => {
    setBusyId(scrim.id);
    try {
      await updateDoc(doc(db, 'scrimmages', scrim.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.UPDATE,
        `scrimmages/${scrim.id}`,
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    try {
      await deleteDoc(doc(db, 'scrimmages', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `scrimmages/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const renderStatus = (status: Scrimmage['status']) => {
    if (status === 'confirmed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Confirmed
        </span>
      );
    }
    if (status === 'completed') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Completed
        </span>
      );
    }
    if (status === 'cancelled') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400">
          <CircleX className="w-3.5 h-3.5" />
          Cancelled
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
        <Clock className="w-3.5 h-3.5" />
        Pending Approval
      </span>
    );
  };

  return (
    <main className="pb-24">
      <section className="border-b border-zinc-800 bg-[#0A0A0E]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
          <button
            type="button"
            onClick={() => onNavigate('home', 'top')}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Evil Nation HQ
          </button>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-mono tracking-wider text-red-500 uppercase mb-2">
                Teamfight Scrimmage Schedule
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                Fighting Field Scrimmage Hub
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 mt-3 max-w-2xl leading-relaxed">
                Strictly Fighting Field Map Only. Review the mandatory 6-game
                format and 10 scrimmage rules below before booking a match with
                Evil Nation.
              </p>
            </div>

            <a
              href="https://www.facebook.com/BossBoyoy18"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-zinc-700 bg-[#0F0F14] text-zinc-100 rounded-md hover:border-red-600 transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              <span>Boss Boyoy (Scrim Authority)</span>
              <ExternalLink className="w-3.5 h-3.5 text-red-500" />
            </a>
          </div>
        </div>
      </section>

      {/* 3 Fighting Field Maps */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              3 Maps — Fighting Field Only (2 Games Per Map)
            </h2>
            <p className="text-sm text-red-400 font-medium mt-1">
              STRICTLY FIGHTING FIELD MAP ONLY. IF NOT, PLEASE CANCEL YOUR
              SCHEDULE.
            </p>
          </div>
          <span className="font-mono text-xs text-zinc-400 tabular-nums shrink-0">
            6 Games Total · Mandatory Completion
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {FIGHTING_FIELD_MAPS.map((m) => (
            <div
              key={m.id}
              className="border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-zinc-900 overflow-hidden">
                {brokenMaps[m.id] ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 p-6">
                    <MapPin className="w-8 h-8 text-red-500 mb-2" />
                    <span className="font-display text-xl font-bold text-white">
                      {m.name}
                    </span>
                  </div>
                ) : (
                  <img
                    src={m.image}
                    alt={`${m.name} Fighting Field map`}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenMaps((prev) => ({ ...prev, [m.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                  <span className="font-display text-2xl font-bold text-white">
                    {m.name}
                  </span>
                  <span className="font-mono text-xs text-red-400 font-semibold tabular-nums">
                    {m.games} Games
                  </span>
                </div>
              </div>
              <div className="p-4 text-xs text-zinc-400">{m.brief}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Official Scrimmage Rules */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-red-500 shrink-0" />
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Official Teamfight Scrimmage Rules
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Mandatory rules for every crew arranging a scrimmage with Evil
                  Nation.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => void handleCopyRules()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded hover:border-red-600 hover:text-white transition-colors cursor-pointer"
              >
                {copiedRules ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Rules Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-red-500" />
                    <span>Copy Rules</span>
                  </>
                )}
              </button>
              <a
                href="https://www.facebook.com/BossBoyoy18"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-red-400 hover:text-red-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>Issued by Boss Boyoy</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {SCRIMMAGE_RULES.map((rule, idx) => (
              <div
                key={rule}
                className="flex items-start gap-3 p-3.5 rounded-md border border-zinc-800/90 bg-[#09090C]"
              >
                <span className="font-mono text-xs font-semibold text-red-500 mt-0.5 shrink-0 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <p className="text-sm text-zinc-100 font-medium leading-snug">
                  {rule}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scheduled Matches + Arrange Form */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Scheduled Matches
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Confirmed and completed Teamfight scrimmages approved by Evil
                  Nation admins.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#0F0F14] border border-zinc-800 rounded-md overflow-x-auto">
                {(['confirmed', 'completed', 'all'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilter(tab)}
                    className={`px-3 py-1 text-xs font-medium rounded capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === tab
                        ? 'bg-red-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab === 'all' ? 'All Approved' : tab}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-8 text-sm text-zinc-400">
                Loading scrimmage schedule...
              </div>
            ) : visibleMatches.length === 0 ? (
              <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-8 text-center">
                <CalendarDays className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
                <p className="text-sm text-zinc-300 font-medium">
                  No scrimmages listed for this filter yet.
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Use the Arrange a Scrimmage form to book a 6-game Fighting
                  Field match.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleMatches.map((match) => {
                  const isOwnPending =
                    !!(user && match.createdByUid === user.uid) &&
                    match.status === 'pending';

                  return (
                    <article
                      key={match.id}
                      className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-zinc-800/80">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
                            <span className="font-mono tabular-nums">
                              {match.scheduleDate} · {match.scheduleTime}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-red-400 font-medium">
                              vs {match.evilSquad || 'SUPERTEAM'}
                            </span>
                          </div>
                          <h3 className="font-display text-2xl font-bold text-white tracking-tight">
                            {match.crew}
                          </h3>
                        </div>
                        {renderStatus(match.status)}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-zinc-500 mb-1">
                            Contact Person
                          </p>
                          <a
                            href={match.contactPersonFb}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-medium text-red-400 hover:text-red-300 transition-colors"
                          >
                            <span>{match.contactPersonName}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500 mb-1">Map Pool</p>
                          <p className="text-zinc-200 text-xs leading-relaxed">
                            {match.maps}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-zinc-500 mb-2">
                          Opposing Lineup ({match.lineup.length}{' '}
                          {match.lineup.length === 1 ? 'Player' : 'Players'})
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {match.lineup.map((player, idx) => (
                            <div
                              key={`${match.id}-p-${idx}`}
                              className="px-2.5 py-1.5 rounded bg-[#09090C] border border-zinc-800/70 text-xs text-zinc-200 truncate"
                            >
                              <span className="font-mono text-zinc-500 mr-1.5 tabular-nums">
                                {idx + 1}.
                              </span>
                              {player}
                            </div>
                          ))}
                        </div>
                      </div>

                      {match.notes && (
                        <p className="text-xs text-zinc-400 border-t border-zinc-800/70 pt-3">
                          Notes: {match.notes}
                        </p>
                      )}

                      {(isAdmin || isOwnPending) && (
                        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-zinc-800/80">
                          {isAdmin && match.status !== 'confirmed' && (
                            <button
                              type="button"
                              disabled={busyId === match.id}
                              onClick={() =>
                                void handleStatusUpdate(match, 'confirmed')
                              }
                              className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              Confirm
                            </button>
                          )}
                          {isAdmin && match.status !== 'completed' && (
                            <button
                              type="button"
                              disabled={busyId === match.id}
                              onClick={() =>
                                void handleStatusUpdate(match, 'completed')
                              }
                              className="px-3 py-1.5 text-xs font-semibold bg-zinc-700 text-white rounded hover:bg-zinc-600 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              Mark Completed
                            </button>
                          )}
                          {(isAdmin || isOwnPending) &&
                            match.status !== 'cancelled' && (
                              <button
                                type="button"
                                disabled={busyId === match.id}
                                onClick={() =>
                                  void handleStatusUpdate(match, 'cancelled')
                                }
                                className="px-3 py-1.5 text-xs font-semibold border border-zinc-700 text-zinc-300 rounded hover:text-white hover:border-zinc-500 disabled:opacity-50 transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          {isAdmin && (
                            <button
                              type="button"
                              disabled={busyId === match.id}
                              onClick={() => void handleDelete(match.id)}
                              className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-400 hover:text-red-300 disabled:opacity-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6">
              <div className="pb-4 mb-5 border-b border-zinc-800">
                <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                  Arrange a Scrimmage
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Submit your crew details, Facebook contact, schedule, and
                  Fighting Field lineup.
                </p>
              </div>

              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Crew Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={crew}
                    onChange={(e) => setCrew(e.target.value)}
                    placeholder="e.g., APEX PREDATORS"
                    className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded-md text-white placeholder:text-zinc-600 focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Target Evil Nation Squad
                  </label>
                  <select
                    value={evilSquad}
                    onChange={(e) => setEvilSquad(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded-md text-white focus:outline-none focus:border-red-600"
                  >
                    {EVIL_SQUAD_OPTIONS.map((sq) => (
                      <option key={sq} value={sq}>
                        {sq}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Contact Person
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Leader / Manager IGN"
                    className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded-md text-white placeholder:text-zinc-600 focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Contact Person (FB Link)
                  </label>
                  <input
                    type="url"
                    required
                    maxLength={220}
                    value={contactFb}
                    onChange={(e) => setContactFb(e.target.value)}
                    placeholder="https://www.facebook.com/username"
                    className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded-md text-white placeholder:text-zinc-600 focus:outline-none focus:border-red-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Schedule Date
                    </label>
                    <input
                      type="date"
                      required
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded-md text-white tabular-nums focus:outline-none focus:border-red-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Schedule Time
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={30}
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      placeholder="e.g., 20:00 PHT"
                      className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded-md text-white tabular-nums placeholder:text-zinc-600 focus:outline-none focus:border-red-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Lineup (One player per line or comma-separated, max 8)
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={lineupRaw}
                    onChange={(e) => setLineupRaw(e.target.value)}
                    placeholder={'Player 1\nPlayer 2\nPlayer 3\nPlayer 4\nPlayer 5'}
                    className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded-md text-white placeholder:text-zinc-600 focus:outline-none focus:border-red-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Notes (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={250}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Room host preference or alternate contact notes"
                    className="w-full px-3 py-2 text-sm bg-[#09090C] border border-zinc-800 rounded-md text-white placeholder:text-zinc-600 focus:outline-none focus:border-red-600"
                  />
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-md border border-zinc-800 bg-[#09090C] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rulesAgreed}
                    onChange={(e) => setRulesAgreed(e.target.checked)}
                    className="mt-0.5 accent-red-600"
                  />
                  <span className="text-xs text-zinc-300 leading-relaxed">
                    We confirm <strong>Fighting Field Only</strong> (Forgotten
                    2, Wheat 2, Old Town 2 — 6 games total) and agree to all 10
                    Evil Nation rules (No Medic, No Sword, No Plank, No Macro,
                    No Ghillie, No Supply Heal, No Spectators).
                  </span>
                </label>

                {formErr && (
                  <div className="flex items-start gap-2 p-3 rounded-md bg-red-950/50 border border-red-800/70 text-xs text-red-300">
                    <CircleAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formErr}</span>
                  </div>
                )}

                {formOk && (
                  <div className="flex items-start gap-2 p-3 rounded-md bg-emerald-950/50 border border-emerald-800/70 text-xs text-emerald-300">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formOk}</span>
                  </div>
                )}

                {user ? (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {submitting
                      ? 'Submitting Request...'
                      : 'Submit Scrimmage Request'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onSignIn}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-zinc-100 text-zinc-950 rounded-md hover:bg-white transition-colors cursor-pointer"
                  >
                    Sign in with Google to Submit Request
                  </button>
                )}
              </form>
            </div>

            {isAdmin && totalPendingCount > 0 && (
              <div className="mt-5 border border-amber-800/60 bg-amber-950/20 rounded-lg p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-amber-300">
                    {totalPendingCount}{' '}
                    {totalPendingCount === 1
                      ? 'Pending Scrimmage Request'
                      : 'Pending Scrimmage Requests'}
                  </p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Pending requests stay hidden from Scheduled Matches until
                    confirmed.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="px-3.5 py-2 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Review in Admin
                </button>
              </div>
            )}

            {userPending.length > 0 && (
              <div className="mt-5 border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
                  <p className="text-xs font-semibold text-zinc-200">
                    Your Pending Requests (Awaiting Admin Confirmation)
                  </p>
                  <span className="font-mono text-xs text-amber-400 tabular-nums">
                    {userPending.length}
                  </span>
                </div>
                {userPending.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded bg-[#09090C] border border-zinc-800/80 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{item.crew}</p>
                      <p className="font-mono text-zinc-400 mt-0.5 tabular-nums">
                        {item.scheduleDate} · {item.scheduleTime}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() =>
                        void handleStatusUpdate(item, 'cancelled')
                      }
                      className="px-2.5 py-1 text-xs border border-zinc-700 text-zinc-300 rounded hover:text-white cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
