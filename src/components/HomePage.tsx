import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CalendarDays,
  ExternalLink,
  Newspaper,
  Search,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  ARENA_STAGE_BG_URL,
  EVIL_LOGO_URL,
  HERO_ARTWORK_URL,
  HERO_MAP_SLIDES,
  ORG_CORE_VALUES,
  ORG_MISSION_AUTHOR,
  ORG_MISSION_PARAGRAPHS,
} from '../data/evilNationDefaults';
import type {
  Achievement,
  GalleryPhoto,
  LeadershipMember,
  NewsPost,
  PageId,
  Scrimmage,
  Sponsor,
  TeamfightRoster,
  Tournament,
} from '../types';

interface HomePageProps {
  rosters: TeamfightRoster[];
  sponsors: Sponsor[];
  achievements: Achievement[];
  leadership: LeadershipMember[];
  tournaments: Tournament[];
  news: NewsPost[];
  scrimmages: Scrimmage[];
  photos: GalleryPhoto[];
  onNavigate: (page: PageId, anchor?: string) => void;
}

export function HomePage({
  rosters,
  sponsors,
  achievements,
  leadership,
  tournaments,
  news,
  scrimmages,
  photos,
  onNavigate,
}: HomePageProps) {
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [rosterFilter, setRosterFilter] = useState('all');
  const [playerQuery, setPlayerQuery] = useState('');

  const heroSlidesMeta = useMemo(
    () => [
      {
        id: 'crest',
        title: 'EVIL NATION CREST',
        subtitle: 'Forgotten Station · Wheat Field · Old Town',
        ariaLabel: 'Show Evil Nation logo crest',
      },
      {
        id: 'warrior',
        title: 'Fighting Field Division',
        subtitle: 'Official Competitive Teamfight Lineup',
        ariaLabel: 'Show Evil Nation warrior art',
      },
      ...HERO_MAP_SLIDES.map((m) => ({
        id: m.id,
        title: m.title,
        subtitle: m.subtitle,
        ariaLabel: `Show ${m.title} map`,
      })),
    ],
    [],
  );

  useEffect(() => {
    if (heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % heroSlidesMeta.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [heroPaused, heroSlidesMeta.length]);

  const photoMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of photos) {
      map.set(item.id, item.imageUrl);
    }
    return map;
  }, [photos]);

  const executiveLeaders = useMemo(
    () =>
      leadership
        .filter((m) => m.tier === 'executive')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [leadership],
  );
  const divisionLeaders = useMemo(
    () =>
      leadership
        .filter((m) => m.tier === 'division')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [leadership],
  );
  const moderators = useMemo(
    () =>
      leadership
        .filter((m) => m.tier === 'moderator')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [leadership],
  );

  const activeSponsors = useMemo(
    () =>
      sponsors
        .filter((s) => s.isActive && s.name.trim().toUpperCase() !== 'EVIL NONE')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [sponsors],
  );

  const sortedRosters = useMemo(
    () => [...rosters].sort((a, b) => a.displayOrder - b.displayOrder),
    [rosters],
  );

  const totalPoolPlayers = useMemo(() => {
    const boys =
      sortedRosters.find((r) => r.id === 'pool-boys')?.players.length ?? 22;
    const girls =
      sortedRosters.find((r) => r.id === 'pool-girls')?.players.length ?? 7;
    return boys + girls;
  }, [sortedRosters]);

  const totalSquads = useMemo(
    () => sortedRosters.filter((r) => r.category === 'squad').length,
    [sortedRosters],
  );

  const filteredRosters = useMemo(() => {
    const q = playerQuery.trim().toLowerCase();
    return sortedRosters
      .filter((r) => {
        if (rosterFilter === 'pools') return r.category === 'pool';
        if (rosterFilter === 'superteam') return r.id === 'superteam';
        if (rosterFilter === 'mainteam')
          return r.id === 'mainteam-boys' || r.id === 'mainteam-girls';
        if (rosterFilter === 'teams')
          return r.id === 'team-1' || r.id === 'team-2';
        if (rosterFilter === 'sub') return r.id === 'sub-team';
        return true;
      })
      .map((r) => {
        if (!q) return r;
        const matchingPlayers = r.players.filter((p) =>
          p.toLowerCase().includes(q),
        );
        const squadMatches = r.squadName.toLowerCase().includes(q);
        return {
          ...r,
          players: squadMatches ? r.players : matchingPlayers,
        };
      })
      .filter((r) => !q || r.players.length > 0);
  }, [sortedRosters, rosterFilter, playerQuery]);

  const squadCards = filteredRosters.filter((r) => r.category === 'squad');
  const poolCards = filteredRosters.filter((r) => r.category === 'pool');

  const topAchievements = useMemo(
    () =>
      [...achievements]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .slice(0, 3),
    [achievements],
  );

  const confirmedScrimCount = useMemo(
    () => scrimmages.filter((s) => s.status === 'confirmed').length,
    [scrimmages],
  );

  const topNews = useMemo(
    () =>
      [...news]
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || a.displayOrder - b.displayOrder)
        .slice(0, 3),
    [news],
  );

  const spotlightTournaments = useMemo(
    () =>
      [...tournaments]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .slice(0, 2),
    [tournaments],
  );

  return (
    <main id="top" className="pb-24">
      {/* Cinematic Esports Hero Stage */}
      <section className="relative border-b border-zinc-800/80 bg-[#060608] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none"
          style={{ backgroundImage: `url(${ARENA_STAGE_BG_URL})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060608]/80 via-[#060608]/85 to-[#060608] pointer-events-none" />
        <div className="absolute inset-0 esports-grid-bg opacity-45 pointer-events-none" />
        <div className="absolute inset-0 crimson-radial-glow pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-14 lg:pt-16 lg:pb-18">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-6 flex flex-col justify-between py-2"
            >
              <div>
                <p className="text-xs font-mono tracking-wider text-red-500 uppercase mb-4">
                  EVIL NATION · Fighting Field Esports Organization
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-white leading-[0.98] mb-5"
                  style={{
                    fontSize: 'clamp(2.65rem, 4.8vw, 4.5rem)',
                    textWrap: 'balance',
                  }}
                >
                  Built for Competitive Fighting Field Teamfights
                </h1>
                <p className="text-base text-zinc-300 leading-relaxed max-w-xl mb-8">
                  Unified command under EVIL•BOSS and EVIL•CLAIR, disciplined
                  Teamfight rosters across Superteam, Mainteam, and Division
                  squads, and verified 6-game scrimmage operations.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('join')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Join Crew
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('scrimmage')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-zinc-100 border border-zinc-700 bg-[#0D0D12]/80 rounded-md hover:border-red-600 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CalendarDays className="w-4 h-4 text-red-500" />
                  Schedule a Scrimmage
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('teams')}
                  className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  View Squads
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>

            {/* Right Visual Showcase: Preserved Logo Crest + Demon Warrior + Fighting Field Maps */}
            <div className="lg:col-span-6">
              <div
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
                className="relative h-full min-h-[300px] lg:min-h-[400px] rounded-lg overflow-hidden border border-zinc-800/90 bg-[#0B090D]"
              >
                <div
                  className={`absolute inset-0 flex items-center justify-center p-8 transition-all duration-700 ease-out ${
                    heroSlide === 0
                      ? 'opacity-100 scale-100'
                      : 'opacity-0 scale-95 pointer-events-none'
                  }`}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.24),rgba(10,9,13,0.96)_72%)] pointer-events-none" />
                  <img
                    src={EVIL_LOGO_URL}
                    alt="Evil Nation official crest logo"
                    referrerPolicy="no-referrer"
                    className="relative z-10 w-52 h-52 sm:w-64 sm:h-64 object-contain drop-shadow-[0_18px_42px_rgba(220,38,38,0.35)]"
                  />
                </div>

                <div
                  className={`absolute inset-0 transition-all duration-700 ease-out ${
                    heroSlide === 1
                      ? 'opacity-100 scale-100'
                      : 'opacity-0 scale-105 pointer-events-none'
                  }`}
                >
                  <img
                    src={HERO_ARTWORK_URL}
                    alt="Evil Nation warrior artwork"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-right sm:object-center"
                  />
                </div>

                {HERO_MAP_SLIDES.map((mapSlide, mapIdx) => {
                  const slideIndex = mapIdx + 2;
                  const isActive = heroSlide === slideIndex;
                  return (
                    <div
                      key={mapSlide.id}
                      className={`absolute inset-0 transition-all duration-1000 ease-out ${
                        isActive
                          ? 'opacity-100 scale-105'
                          : 'opacity-0 scale-100 pointer-events-none'
                      }`}
                    >
                      <img
                        src={mapSlide.imageUrl}
                        alt={`${mapSlide.title} Fighting Field tactical overview`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  );
                })}

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent pointer-events-none" />

                <div className="absolute bottom-4 left-5 right-5 z-20 flex items-center justify-between gap-4 text-xs text-zinc-300">
                  <div className="min-w-0">
                    <span className="font-semibold text-white tracking-wide uppercase">
                      {heroSlidesMeta[heroSlide]?.title}
                    </span>
                    <span className="hidden sm:inline font-mono tabular-nums text-zinc-400 ml-2.5">
                      {heroSlidesMeta[heroSlide]?.subtitle}
                    </span>
                  </div>
                  <div
                    className="flex items-center gap-1.5 shrink-0"
                    role="tablist"
                    aria-label="Homepage hero visual"
                  >
                    {heroSlidesMeta.map((meta, idx) => (
                      <button
                        key={meta.id}
                        type="button"
                        role="tab"
                        aria-selected={heroSlide === idx}
                        aria-label={meta.ariaLabel}
                        onClick={() => setHeroSlide(idx)}
                        className={`h-1.5 rounded-sm transition-all cursor-pointer ${
                          heroSlide === idx
                            ? 'w-7 bg-red-600'
                            : 'w-3.5 bg-zinc-600 hover:bg-zinc-400'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width KPI Strip */}
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-8 border-t border-zinc-800/80">
            <div className="p-4 rounded-lg border border-zinc-800/90 bg-[#0F0F14]">
              <p className="text-xs text-zinc-400 mb-1">Teamfight Pool</p>
              <p className="font-display text-3xl font-bold text-white tabular-nums">
                {totalPoolPlayers} Players
              </p>
            </div>
            <div className="p-4 rounded-lg border border-zinc-800/90 bg-[#0F0F14]">
              <p className="text-xs text-zinc-400 mb-1">Active Squads</p>
              <p className="font-display text-3xl font-bold text-white tabular-nums">
                {totalSquads} Lineups
              </p>
            </div>
            <div className="p-4 rounded-lg border border-zinc-800/90 bg-[#0F0F14]">
              <p className="text-xs text-zinc-400 mb-1">Verified Match Wins</p>
              <p className="font-display text-3xl font-bold text-white tabular-nums">
                {achievements.length} Victories
              </p>
            </div>
            <div className="p-4 rounded-lg border border-zinc-800/90 bg-[#0F0F14]">
              <p className="text-xs text-zinc-400 mb-1">Scrimmage Format</p>
              <p className="font-display text-3xl font-bold text-white tabular-nums">
                {confirmedScrimCount > 0
                  ? `${confirmedScrimCount} Active · 6 Games`
                  : '6 Games Total'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Executive Leadership */}
      <section
        id="leadership"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Leadership
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Executive command and infrastructure leads of Evil Nation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('leadership')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors cursor-pointer self-start sm:self-auto"
          >
            Full Command Structure
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {executiveLeaders.map((leader) => {
            const portrait =
              photoMap.get(`lead-${leader.id}`) || leader.photoUrl;
            return (
              <div
                key={leader.id}
                className="border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden flex flex-col justify-between hover:border-red-600/50 transition-colors"
              >
                <div className="relative aspect-[4/5] w-full bg-[#09090C] overflow-hidden border-b border-zinc-800/80">
                  {portrait ? (
                    <img
                      src={portrait}
                      alt={`${leader.ign} portrait`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#17171D] via-[#101014] to-[#0A0A0D] p-6">
                      <img
                        src={EVIL_LOGO_URL}
                        alt="Evil Nation emblem"
                        referrerPolicy="no-referrer"
                        className="w-24 h-24 object-contain opacity-85"
                      />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-red-400 font-medium mb-1.5">
                      {leader.title}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-white tracking-tight mb-2">
                      {leader.ign}
                    </h3>
                    <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                      {leader.roleDetail}
                    </p>
                  </div>
                  {leader.fbUrl && (
                    <a
                      href={leader.fbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-between w-full px-4 py-2.5 text-xs font-semibold text-zinc-100 border border-zinc-800 rounded-md hover:border-red-600/70 hover:text-white transition-colors"
                    >
                      <span>Facebook Profile</span>
                      <ExternalLink className="w-3.5 h-3.5 text-red-500" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Division Leaders */}
      <section
        id="divisions"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
      >
        <div className="mb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Division Leaders
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Assigned officers overseeing squad readiness, discipline, and daily
            coordination.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {divisionLeaders.map((div) => (
            <div
              key={div.id}
              className="border border-zinc-800 bg-[#0F0F14] rounded-lg px-5 py-4 flex items-center justify-between hover:border-zinc-700 transition-colors"
            >
              <div>
                <p className="text-xs text-zinc-400 mb-0.5">{div.title}</p>
                <h3 className="font-display text-xl font-bold text-white tracking-tight">
                  {div.ign}
                </h3>
              </div>
              <span className="font-mono text-xs text-red-500 tabular-nums">
                Active Officer
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Moderators */}
      <section
        id="moderators"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
      >
        <div className="mb-8">
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Moderators
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Community moderation, rule compliance, and direct member support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {moderators.map((mod) => (
            <div
              key={mod.id}
              className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-zinc-400 mb-2">Moderator</p>
                <h3 className="font-display text-2xl font-bold text-white tracking-tight mb-1.5">
                  {mod.ign}
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {mod.roleDetail}
                </p>
              </div>
              {mod.fbUrl && (
                <a
                  href={mod.fbUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
                >
                  <span>Contact via Facebook</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Major Sponsors */}
      <section
        id="sponsors"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Major Sponsors
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Official backers supporting Evil Nation competitive operations
              and tournaments.
            </p>
          </div>
        </div>

        {activeSponsors.length === 0 ? (
          <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 text-sm text-zinc-400">
            No active sponsors listed right now. Admins can add sponsors from
            the Admin Console.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {activeSponsors.map((sponsor) => (
              <div
                key={sponsor.id}
                className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
                    <span>{sponsor.tier}</span>
                    <span className="text-red-500 font-medium">
                      Active Partner
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white tracking-tight mb-2">
                    {sponsor.name}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {sponsor.description}
                  </p>
                </div>
                {sponsor.link && (
                  <a
                    href={sponsor.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-zinc-200 hover:text-white transition-colors"
                  >
                    <span>Visit Sponsor Page</span>
                    <ExternalLink className="w-3.5 h-3.5 text-red-500" />
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Teamfight Players & Squads */}
      <section
        id="teamfight"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Teamfight Players & Squads
            </h2>
            <div className="flex flex-wrap items-center gap-4 mt-1">
              <p className="text-sm text-zinc-400">
                Official Evil Nation Teamfight roster pools and active
                competitive lineups.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('players')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Open Players Directory & Gallery</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={playerQuery}
                onChange={(e) => setPlayerQuery(e.target.value)}
                placeholder="Search player IGN..."
                aria-label="Search Teamfight player IGN"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-[#0F0F14] border border-zinc-800 rounded-md text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#0F0F14] border border-zinc-800 rounded-md overflow-x-auto">
              {[
                { id: 'all', label: 'All' },
                { id: 'superteam', label: 'Superteam' },
                { id: 'mainteam', label: 'Mainteam' },
                { id: 'teams', label: 'Team 1 & 2' },
                { id: 'sub', label: 'Sub Team' },
                { id: 'pools', label: 'Player Pools' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRosterFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    rosterFilter === tab.id
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-10">
          {squadCards.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-xl font-bold text-zinc-200 tracking-wide uppercase">
                  Competitive Squads
                </h3>
                <span className="text-xs text-zinc-400 tabular-nums">
                  {squadCards.length}{' '}
                  {squadCards.length === 1 ? 'Squad' : 'Squads'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {squadCards.map((squad) => (
                  <div
                    key={squad.id}
                    className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800/80">
                      <h4 className="font-display text-xl font-bold text-white tracking-tight">
                        {squad.squadName}
                      </h4>
                      <span className="font-mono text-xs text-zinc-400 tabular-nums">
                        {squad.players.length}{' '}
                        {squad.players.length === 1 ? 'Player' : 'Players'}
                      </span>
                    </div>
                    <ul className="space-y-2">
                      {squad.players.map((ign) => (
                        <li
                          key={`${squad.id}-${ign}`}
                          className="flex items-center justify-between text-sm py-1.5 px-2.5 rounded bg-[#09090C] border border-zinc-800/60"
                        >
                          <span className="font-medium text-zinc-100">
                            {ign}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {poolCards.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-xl font-bold text-zinc-200 tracking-wide uppercase">
                  Teamfight Players Pool
                </h3>
                <span className="text-xs text-zinc-400 tabular-nums">
                  Boys & Girls Roster
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {poolCards.map((pool) => (
                  <div
                    key={pool.id}
                    className={`border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 ${
                      pool.id === 'pool-boys' ? 'lg:col-span-2' : 'lg:col-span-1'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800/80">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-red-500" />
                        <h4 className="font-display text-xl font-bold text-white tracking-tight">
                          {pool.squadName}
                        </h4>
                      </div>
                      <span className="font-mono text-xs text-zinc-400 tabular-nums">
                        {pool.players.length} Players
                      </span>
                    </div>
                    <div
                      className={`grid gap-2 ${
                        pool.id === 'pool-boys'
                          ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                          : 'grid-cols-1'
                      }`}
                    >
                      {pool.players.map((ign) => (
                        <div
                          key={`${pool.id}-${ign}`}
                          className="flex items-center px-3 py-2 rounded bg-[#09090C] border border-zinc-800/60 text-sm"
                        >
                          <span className="font-medium text-zinc-100 truncate">
                            {ign}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Tournaments & Recent Achievements */}
      <section
        id="achievements-preview"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Tournaments & Recent Victories
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Active tournament brackets and verified match screenshots from
              Evil Nation squads.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('tournaments')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-zinc-700 text-zinc-100 rounded-md hover:border-red-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tournament Hub
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('achievements')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5" />
              View All {achievements.length} Victories
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Featured Active Tournaments */}
        {spotlightTournaments.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {spotlightTournaments.map((t) => (
              <div
                key={t.id}
                className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 flex flex-col justify-between hover:border-red-600/50 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-zinc-400 mb-2">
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
                  <h3 className="font-display text-2xl font-bold text-white tracking-tight mb-2">
                    {t.name}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                    {t.summary}
                  </p>
                </div>
                <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-300">
                  <span className="font-mono tabular-nums text-zinc-400">
                    {t.startDate} · {t.participatingSquad}
                  </span>
                  <span className="font-semibold text-amber-400">
                    {t.placement}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topAchievements.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate('achievements')}
              className="border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden text-left hover:border-red-600/70 transition-colors group cursor-pointer"
            >
              <div className="relative aspect-video bg-[#08080B] overflow-hidden border-b border-zinc-800">
                <img
                  src={item.imageUrl}
                  alt={`${item.title} (${item.teamScore})`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                  <div>
                    <p className="font-mono text-[11px] text-red-400 uppercase">
                      WIN · vs {item.opponentCrew}
                    </p>
                    <p className="font-display text-2xl font-bold text-white tabular-nums leading-none">
                      {item.teamScore}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-zinc-300 bg-black/75 border border-zinc-800 px-2 py-1 rounded">
                    Rounds {item.roundsScore}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <p className="font-display text-lg font-bold text-white">
                  {item.title}
                </p>
                <p className="text-xs text-amber-400 font-medium mt-1">
                  MVP: {item.mvpIgn}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Latest News & Dispatches */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Organization News
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Official announcements, roster dispatches, and tournament updates.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('news')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Newspaper className="w-3.5 h-3.5" />
            All Announcements
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {topNews.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => onNavigate('news')}
              className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 text-left flex flex-col justify-between hover:border-red-600/60 transition-colors cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
                  <span className="text-red-400 font-medium">
                    {post.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {post.publishedAt}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-white tracking-tight mb-2">
                  {post.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                  {post.summary}
                </p>
              </div>
              <p className="text-xs text-zinc-500 pt-3 border-t border-zinc-800/80">
                Issued by {post.authorIgn}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Our Mission & Core Values */}
      <section
        id="mission-values"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono tracking-wider text-red-500 uppercase mb-1.5">
              EVILNATION Charter
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Our Mission & Core Values
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>About EVIL NATION</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 sm:p-8 mb-6">
          <h3 className="font-display text-2xl font-bold text-white tracking-tight mb-4">
            OUR MISSION
          </h3>
          <div className="space-y-3 text-sm sm:text-base text-zinc-300 leading-relaxed max-w-4xl">
            {ORG_MISSION_PARAGRAPHS.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-5 pt-4 border-t border-zinc-800/80 text-sm font-semibold text-white">
            — {ORG_MISSION_AUTHOR}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {ORG_CORE_VALUES.map((value) => (
            <div
              key={value.number}
              className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 hover:border-red-600/50 transition-colors"
            >
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-mono text-sm font-bold text-red-500 tabular-nums">
                  {value.number}.
                </span>
                <h3 className="font-display text-xl font-bold text-white tracking-tight">
                  {value.title}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Support */}
      <section
        id="support"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20"
      >
        <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white mb-2">
                Contact Support
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                For recruitment inquiries, roster verification, or scrimmage
                coordination, reach our official clan support directly on
                Facebook.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('join')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  Join Evil Nation Crew
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('scrimmage')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-zinc-700 text-zinc-100 rounded-md hover:border-red-600 hover:text-white transition-colors cursor-pointer"
                >
                  <CalendarDays className="w-4 h-4 text-red-500" />
                  Open Scrimmage Schedule
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-zinc-800 bg-[#09090C] rounded-lg p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-red-500 font-medium mb-1">
                    Official Contact Support
                  </p>
                  <h3 className="font-display text-2xl font-bold text-white mb-1">
                    EVIL•SAI
                  </h3>
                  <p className="text-xs text-zinc-400 mb-4">
                    Clan Moderator & Member Support Desk
                  </p>
                </div>
                <a
                  href="https://www.facebook.com/jhosent.camonias"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between w-full px-3.5 py-2 text-xs font-semibold text-white bg-zinc-900 border border-zinc-700 rounded-md hover:border-red-600 transition-colors"
                >
                  <span>Message EVIL•SAI on Facebook</span>
                  <ExternalLink className="w-3.5 h-3.5 text-red-500" />
                </a>
              </div>

              <div className="border border-zinc-800 bg-[#09090C] rounded-lg p-5 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-zinc-400 font-medium mb-1">
                    Clan Boss & Scrims
                  </p>
                  <h3 className="font-display text-2xl font-bold text-white mb-1">
                    Boss Boyoy
                  </h3>
                  <p className="text-xs text-zinc-400 mb-4">
                    EVIL•BOSS · Final Scrimmage Authority
                  </p>
                </div>
                <a
                  href="https://www.facebook.com/BossBoyoy18"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-between w-full px-3.5 py-2 text-xs font-semibold text-white bg-zinc-900 border border-zinc-700 rounded-md hover:border-red-600 transition-colors"
                >
                  <span>Message Boss Boyoy on Facebook</span>
                  <ExternalLink className="w-3.5 h-3.5 text-red-500" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
