import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { deleteDoc, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { CHAMPIONSHIP_TROPHY_IMG_URL } from '../data/evilNationDefaults';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { Achievement, PageId, Tournament } from '../types';

interface TournamentsAchievementsPageProps {
  tournaments: Tournament[];
  achievements: Achievement[];
  user: User | null;
  isAdmin: boolean;
  initialSection?: 'tournaments' | 'achievements';
  onNavigate: (page: PageId, anchor?: string) => void;
}

const VALID_SCREENSHOT = /^(https:\/\/|\/assets\/aistudio\/|\/src\/assets\/images\/).+$/;

export function TournamentsAchievementsPage({
  tournaments,
  achievements,
  user,
  isAdmin,
  initialSection = 'tournaments',
  onNavigate,
}: TournamentsAchievementsPageProps) {
  const [section, setSection] = useState<'tournaments' | 'achievements'>(
    initialSection,
  );
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'upcoming' | 'ongoing' | 'completed'
  >('all');
  const [crewFilter, setCrewFilter] = useState('ALL');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const [title, setTitle] = useState('');
  const [opponentCrew, setOpponentCrew] = useState('');
  const [teamScore, setTeamScore] = useState('');
  const [roundsScore, setRoundsScore] = useState('');
  const [mvpIgn, setMvpIgn] = useState('');
  const [mvpStats, setMvpStats] = useState('');
  const [matchDate, setMatchDate] = useState('');
  const [lineupRaw, setLineupRaw] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const sortedTournaments = useMemo(
    () =>
      [...tournaments]
        .filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter))
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [tournaments, statusFilter],
  );

  const normalizeCrew = (raw: string): string => {
    const clean = raw.trim().toUpperCase();
    return clean === 'ASTR' ? 'ASTRO' : clean;
  };

  const [groupByTeam, setGroupByTeam] = useState(true);

  const sortedAchievements = useMemo(
    () => [...achievements].sort((a, b) => a.displayOrder - b.displayOrder),
    [achievements],
  );

  const crewCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of sortedAchievements) {
      const tag = normalizeCrew(item.opponentCrew);
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
    return counts;
  }, [sortedAchievements]);

  const crewFilters = useMemo(
    () => [
      'ALL',
      ...Array.from(
        new Set(sortedAchievements.map((a) => normalizeCrew(a.opponentCrew))),
      ).sort((a, b) => a.localeCompare(b)),
    ],
    [sortedAchievements],
  );

  const filteredAchievements = useMemo(
    () =>
      crewFilter === 'ALL'
        ? sortedAchievements
        : sortedAchievements.filter(
            (a) => normalizeCrew(a.opponentCrew) === crewFilter,
          ),
    [sortedAchievements, crewFilter],
  );

  const groupedByTeam = useMemo(() => {
    const groups = new Map<string, Achievement[]>();
    for (const item of filteredAchievements) {
      const tag = normalizeCrew(item.opponentCrew);
      const list = groups.get(tag) || [];
      groups.set(tag, [...list, item]);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredAchievements]);

  const activeIdx = useMemo(
    () => filteredAchievements.findIndex((a) => a.id === activeId),
    [filteredAchievements, activeId],
  );
  const activeItem = activeIdx >= 0 ? filteredAchievements[activeIdx] : null;

  useEffect(() => {
    if (!activeItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveId(null);
      } else if (
        e.key === 'ArrowRight' &&
        filteredAchievements.length > 1
      ) {
        const next = (activeIdx + 1) % filteredAchievements.length;
        setActiveId(filteredAchievements[next].id);
      } else if (e.key === 'ArrowLeft' && filteredAchievements.length > 1) {
        const prev =
          (activeIdx - 1 + filteredAchievements.length) %
          filteredAchievements.length;
        setActiveId(filteredAchievements[prev].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeItem, filteredAchievements, activeIdx]);

  const handleAddAchievement = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setFeedback(null);

    const cleanTitle = title.trim().slice(0, 100);
    const cleanCrew = opponentCrew.trim().toUpperCase().slice(0, 40);
    const cleanScore = teamScore.trim().slice(0, 20);
    const cleanRounds = roundsScore.trim().slice(0, 20);
    const cleanMvp = mvpIgn.trim().slice(0, 50);
    const cleanStats = mvpStats.trim().slice(0, 100);
    const cleanDate = matchDate.trim().slice(0, 40);
    const cleanUrl = imageUrl.trim().slice(0, 500);
    const lineup = lineupRaw
      .split(/[\n,]+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0)
      .slice(0, 8)
      .map((p) => p.slice(0, 50));

    if (cleanTitle.length < 2 || cleanCrew.length < 1 || cleanScore.length < 3) {
      setFeedback({
        type: 'err',
        text: 'Enter match title, opponent crew, and team score.',
      });
      return;
    }
    if (!VALID_SCREENSHOT.test(cleanUrl)) {
      setFeedback({
        type: 'err',
        text: 'Screenshot URL must start with https:// or /assets/aistudio/.',
      });
      return;
    }
    if (lineup.length < 1) {
      setFeedback({
        type: 'err',
        text: 'Enter at least 1 player in the Evil Nation lineup.',
      });
      return;
    }

    const docId = `win-${cleanCrew.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`.slice(
      0,
      80,
    );
    setSaving(true);
    try {
      await setDoc(doc(db, 'achievements', docId), {
        title: cleanTitle,
        opponentCrew: cleanCrew,
        teamScore: cleanScore,
        roundsScore: cleanRounds || '3 - 0',
        mvpIgn: cleanMvp || lineup[0],
        mvpStats: cleanStats,
        matchDate: cleanDate || 'Verified Match',
        lineup,
        imageUrl: cleanUrl,
        displayOrder: sortedAchievements.length + 1,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setOpponentCrew('');
      setTeamScore('');
      setRoundsScore('');
      setMvpIgn('');
      setMvpStats('');
      setMatchDate('');
      setLineupRaw('');
      setImageUrl('');
      setShowAddForm(false);
      setFeedback({
        type: 'ok',
        text: `Added "${cleanTitle}" to Evil Nation Achievements.`,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `achievements/${docId}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAchievement = async (id: string) => {
    if (!user || !isAdmin) return;
    try {
      await deleteDoc(doc(db, 'achievements', id));
      if (activeId === id) setActiveId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `achievements/${id}`);
    }
  };

  return (
    <main className="pb-24">
      <section className="relative border-b border-zinc-800 bg-[#0A0A0E] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-15 pointer-events-none"
          style={{ backgroundImage: `url(${CHAMPIONSHIP_TROPHY_IMG_URL})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0E] via-[#0A0A0E]/80 to-[#0A0A0E]/70 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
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
                Competitive Record
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                Tournaments & Match Achievements
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 mt-3 max-w-2xl leading-relaxed">
                Track active Evil Nation tournament campaigns alongside{' '}
                {sortedAchievements.length} verified Teamfight victory
                screenshots and MVP stat lines.
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#121216] border border-zinc-800 rounded-md w-fit">
              <button
                type="button"
                onClick={() => setSection('tournaments')}
                className={`px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  section === 'tournaments'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Tournaments ({tournaments.length})
              </button>
              <button
                type="button"
                onClick={() => setSection('achievements')}
                className={`px-4 py-2 text-xs font-semibold rounded transition-colors cursor-pointer ${
                  section === 'achievements'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Match Victories ({sortedAchievements.length})
              </button>
            </div>
          </div>
        </div>
      </section>

      {section === 'tournaments' ? (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-[#0F0F14] border border-zinc-800 rounded-md w-fit">
              {(['all', 'upcoming', 'ongoing', 'completed'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 text-xs font-semibold rounded capitalize transition-colors cursor-pointer ${
                      statusFilter === st
                        ? 'bg-red-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ),
              )}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="px-4 py-2 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded-md hover:border-red-600 hover:text-white transition-colors cursor-pointer w-fit"
              >
                Manage Tournaments in Admin
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {sortedTournaments.map((t) => (
              <article
                key={t.id}
                className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 flex flex-col justify-between hover:border-red-600/50 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-400 mb-3">
                    <span>{t.gameDivision}</span>
                    <span
                      className={`font-semibold uppercase ${
                        t.status === 'ongoing'
                          ? 'text-red-400'
                          : t.status === 'upcoming'
                            ? 'text-amber-400'
                            : 'text-emerald-400'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-white tracking-tight mb-2">
                    {t.name}
                  </h2>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-5">
                    {t.summary}
                  </p>
                </div>

                <div className="space-y-2.5 pt-4 border-t border-zinc-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">Squad</span>
                    <span className="text-zinc-200 font-semibold">
                      {t.participatingSquad}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">Schedule</span>
                    <span className="font-mono text-zinc-300 tabular-nums">
                      {t.startDate} → {t.endDate}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">Format</span>
                    <span className="text-zinc-300 text-right">{t.format}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-500">Standing</span>
                    <span className="text-amber-400 font-semibold">
                      {t.placement}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-[#0F0F14] border border-zinc-800 rounded-md overflow-x-auto">
              {crewFilters.map((crew) => {
                const count =
                  crew === 'ALL'
                    ? sortedAchievements.length
                    : crewCounts.get(crew) || 0;
                return (
                  <button
                    key={crew}
                    type="button"
                    onClick={() => setCrewFilter(crew)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      crewFilter === crew
                        ? 'bg-red-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {crew === 'ALL' ? `All Teams (${count})` : `${crew} (${count})`}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {crewFilter === 'ALL' && (
                <div className="flex items-center gap-1 p-1 bg-[#0F0F14] border border-zinc-800 rounded-md">
                  <button
                    type="button"
                    onClick={() => setGroupByTeam(true)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                      groupByTeam
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    By Team
                  </button>
                  <button
                    type="button"
                    onClick={() => setGroupByTeam(false)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                      !groupByTeam
                        ? 'bg-zinc-800 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    All Grid
                  </button>
                </div>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowAddForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer w-fit"
                >
                  <Plus className="w-4 h-4" />
                  {showAddForm ? 'Close Form' : 'Add Victory Screenshot'}
                </button>
              )}
            </div>
          </div>

          {feedback && (
            <div
              className={`p-3.5 rounded-md border text-xs ${
                feedback.type === 'ok'
                  ? 'bg-emerald-950/50 border-emerald-800/70 text-emerald-300'
                  : 'bg-red-950/50 border-red-800/70 text-red-300'
              }`}
            >
              {feedback.text}
            </div>
          )}

          {showAddForm && isAdmin && (
            <form
              onSubmit={(e) => void handleAddAchievement(e)}
              className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Match Title (e.g. Clean Sweep vs ORD)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white"
              />
              <input
                type="text"
                required
                value={opponentCrew}
                onChange={(e) => setOpponentCrew(e.target.value)}
                placeholder="Opponent Crew Tag (e.g. ORD)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white"
              />
              <input
                type="text"
                required
                value={teamScore}
                onChange={(e) => setTeamScore(e.target.value)}
                placeholder="Team Score (e.g. 15 - 3)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white"
              />
              <input
                type="text"
                value={roundsScore}
                onChange={(e) => setRoundsScore(e.target.value)}
                placeholder="Rounds Score (e.g. 3 - 0)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white"
              />
              <input
                type="text"
                value={mvpIgn}
                onChange={(e) => setMvpIgn(e.target.value)}
                placeholder="MVP IGN (e.g. EVIL•DREYY)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white"
              />
              <input
                type="text"
                value={mvpStats}
                onChange={(e) => setMvpStats(e.target.value)}
                placeholder="MVP Stats (e.g. 6 Kills · 3 Assists)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white"
              />
              <input
                type="text"
                value={matchDate}
                onChange={(e) => setMatchDate(e.target.value)}
                placeholder="Match Date (e.g. Dec 09 · 19:21)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white"
              />
              <input
                type="text"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Screenshot URL (https://... or /assets/aistudio/...)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white sm:col-span-2"
              />
              <textarea
                required
                rows={2}
                value={lineupRaw}
                onChange={(e) => setLineupRaw(e.target.value)}
                placeholder="Lineup IGNs (comma or line separated)"
                className="px-3 py-2 text-xs bg-[#09090C] border border-zinc-800 rounded text-white sm:col-span-2 lg:col-span-3"
              />
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-xs font-semibold bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 cursor-pointer w-fit"
              >
                {saving ? 'Saving Victory...' : 'Publish Match Victory'}
              </button>
            </form>
          )}

          {crewFilter === 'ALL' && groupByTeam ? (
            <div className="space-y-12">
              {groupedByTeam.map(([teamName, items]) => (
                <div key={teamName} className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-3 border-b border-zinc-800">
                    <div>
                      <p className="text-xs font-mono text-red-500 uppercase">
                        Team Folder · Verified Match Log
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                        EVIL NATION vs {teamName}
                      </h2>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-zinc-400">
                      <span className="font-mono tabular-nums">
                        {items.length} {items.length === 1 ? 'Match' : 'Matches'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCrewFilter(teamName)}
                        className="text-red-400 hover:text-red-300 font-semibold cursor-pointer"
                      >
                        Isolate Team →
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden flex flex-col justify-between hover:border-red-600/60 transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => setActiveId(item.id)}
                          className="text-left group cursor-pointer"
                        >
                          <div className="relative aspect-video bg-[#08080B] overflow-hidden border-b border-zinc-800">
                            <img
                              src={item.imageUrl}
                              alt={`${item.title} (${item.teamScore})`}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full ${
                                item.teamScore === 'WIN'
                                  ? 'object-contain bg-zinc-950 p-2'
                                  : 'object-cover group-hover:scale-[1.03]'
                              } transition-transform duration-300`}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                              <div>
                                <p className="font-mono text-[11px] text-red-400 uppercase">
                                  WIN · vs {normalizeCrew(item.opponentCrew)}
                                </p>
                                <p className="font-display text-2xl font-bold text-white tabular-nums leading-none">
                                  {item.teamScore}
                                </p>
                              </div>
                              <span className="font-mono text-xs text-zinc-300 bg-black/75 border border-zinc-800 px-2 py-1 rounded">
                                {item.roundsScore.includes('-')
                                  ? `Rounds ${item.roundsScore}`
                                  : item.roundsScore}
                              </span>
                            </div>
                          </div>
                          <div className="p-4 space-y-2">
                            <div className="flex items-center justify-between text-xs text-zinc-400">
                              <span className="font-mono tabular-nums">
                                {item.matchDate}
                              </span>
                              <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                                <Trophy className="w-3.5 h-3.5" />
                                MVP: {item.mvpIgn}
                              </span>
                            </div>
                            <h3 className="font-display text-xl font-bold text-white">
                              {item.title}
                            </h3>
                            {item.mvpStats && (
                              <p className="text-xs text-zinc-400">{item.mvpStats}</p>
                            )}
                            <p className="text-xs text-zinc-500 truncate pt-1">
                              Lineup: {item.lineup.join(' · ')}
                            </p>
                          </div>
                        </button>
                        {isAdmin && (
                          <div className="px-4 py-2.5 border-t border-zinc-800/80 flex justify-end">
                            <button
                              type="button"
                              onClick={() => void handleDeleteAchievement(item.id)}
                              className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-red-400 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAchievements.map((item) => (
                <div
                  key={item.id}
                  className="border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden flex flex-col justify-between hover:border-red-600/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(item.id)}
                    className="text-left group cursor-pointer"
                  >
                    <div className="relative aspect-video bg-[#08080B] overflow-hidden border-b border-zinc-800">
                      <img
                        src={item.imageUrl}
                        alt={`${item.title} (${item.teamScore})`}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full ${
                          item.teamScore === 'WIN'
                            ? 'object-contain bg-zinc-950 p-2'
                            : 'object-cover group-hover:scale-[1.03]'
                        } transition-transform duration-300`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                        <div>
                          <p className="font-mono text-[11px] text-red-400 uppercase">
                            WIN · vs {normalizeCrew(item.opponentCrew)}
                          </p>
                          <p className="font-display text-2xl font-bold text-white tabular-nums leading-none">
                            {item.teamScore}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-zinc-300 bg-black/75 border border-zinc-800 px-2 py-1 rounded">
                          {item.roundsScore.includes('-')
                            ? `Rounds ${item.roundsScore}`
                            : item.roundsScore}
                        </span>
                      </div>
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span className="font-mono tabular-nums">
                          {item.matchDate}
                        </span>
                        <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                          <Trophy className="w-3.5 h-3.5" />
                          MVP: {item.mvpIgn}
                        </span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-white">
                        {item.title}
                      </h3>
                      {item.mvpStats && (
                        <p className="text-xs text-zinc-400">{item.mvpStats}</p>
                      )}
                      <p className="text-xs text-zinc-500 truncate pt-1">
                        Lineup: {item.lineup.join(' · ')}
                      </p>
                    </div>
                  </button>
                  {isAdmin && (
                    <div className="px-4 py-2.5 border-t border-zinc-800/80 flex justify-end">
                      <button
                        type="button"
                        onClick={() => void handleDeleteAchievement(item.id)}
                        className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-4xl w-full border border-zinc-800 bg-[#101015] rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
              <div>
                <p className="text-xs font-mono text-red-400">
                  WIN vs {activeItem.opponentCrew} · {activeItem.matchDate}
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {activeItem.title} ({activeItem.teamScore})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveId(null)}
                aria-label="Close match modal"
                className="p-2 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="relative aspect-video bg-black rounded-md overflow-hidden border border-zinc-800">
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
                {filteredAchievements.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const prev =
                          (activeIdx - 1 + filteredAchievements.length) %
                          filteredAchievements.length;
                        setActiveId(filteredAchievements[prev].id);
                      }}
                      aria-label="Previous match"
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/75 border border-zinc-700 text-white hover:border-red-500 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next =
                          (activeIdx + 1) % filteredAchievements.length;
                        setActiveId(filteredAchievements[next].id);
                      }}
                      aria-label="Next match"
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/75 border border-zinc-700 text-white hover:border-red-500 cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-300">
                <div>
                  <span className="text-zinc-500">MVP: </span>
                  <span className="text-amber-400 font-semibold">
                    {activeItem.mvpIgn}
                  </span>
                  {activeItem.mvpStats && (
                    <span className="text-zinc-400 ml-2">
                      ({activeItem.mvpStats})
                    </span>
                  )}
                </div>
                <div className="text-zinc-400">
                  Lineup: {activeItem.lineup.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
