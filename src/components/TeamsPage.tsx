import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, Shield, Users } from 'lucide-react';
import {
  DEFAULT_MEMBER_PORTRAITS,
  EVIL_LOGO_URL,
  makeMemberId,
} from '../data/evilNationDefaults';
import type {
  Achievement,
  GalleryPhoto,
  PageId,
  TeamfightRoster,
} from '../types';

interface TeamsPageProps {
  rosters: TeamfightRoster[];
  photos: GalleryPhoto[];
  achievements: Achievement[];
  onNavigate: (page: PageId, anchor?: string) => void;
}

export function TeamsPage({
  rosters,
  photos,
  achievements,
  onNavigate,
}: TeamsPageProps) {
  const [filter, setFilter] = useState<'all' | 'squad' | 'pool'>('all');
  const [search, setSearch] = useState('');

  const sortedRosters = useMemo(
    () => [...rosters].sort((a, b) => a.displayOrder - b.displayOrder),
    [rosters],
  );

  const portraitByIgn = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of rosters) {
      if (r.id === 'pool-boys') {
        for (const p of r.players) {
          const id = makeMemberId('boys', p);
          if (DEFAULT_MEMBER_PORTRAITS[id]) {
            map.set(p.trim().toUpperCase(), DEFAULT_MEMBER_PORTRAITS[id]);
          }
        }
      }
      if (r.id === 'pool-girls') {
        for (const p of r.players) {
          const id = makeMemberId('girls', p);
          if (DEFAULT_MEMBER_PORTRAITS[id]) {
            map.set(p.trim().toUpperCase(), DEFAULT_MEMBER_PORTRAITS[id]);
          }
        }
      }
    }
    for (const photo of photos) {
      map.set(photo.ign.trim().toUpperCase(), photo.imageUrl);
    }
    return map;
  }, [rosters, photos]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedRosters
      .filter((r) => (filter === 'all' ? true : r.category === filter))
      .map((r) => {
        if (!q) return r;
        if (r.squadName.toLowerCase().includes(q)) return r;
        return {
          ...r,
          players: r.players.filter((p) => p.toLowerCase().includes(q)),
        };
      })
      .filter((r) => !q || r.players.length > 0);
  }, [sortedRosters, filter, search]);

  const squads = filtered.filter((r) => r.category === 'squad');
  const pools = filtered.filter((r) => r.category === 'pool');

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
                Competitive Divisions
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                Teamfight Squads & Pools
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 mt-3 max-w-2xl leading-relaxed">
                Active competitive lineups spanning Superteam, Mainteam Boys &
                Girls, Team 1, Team 2, Sub Team, and full Division Pools.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('players')}
                className="px-4 py-2.5 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded-md hover:border-red-600 transition-colors cursor-pointer"
              >
                Players Directory
              </button>
              <button
                type="button"
                onClick={() => onNavigate('scrimmage')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
              >
                Challenge a Squad
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-6 border-t border-zinc-800/80">
            <div className="flex items-center gap-1 p-1 bg-[#121216] border border-zinc-800 rounded-md w-fit">
              {[
                { id: 'all', label: 'All Divisions' },
                { id: 'squad', label: 'Active Squads' },
                { id: 'pool', label: 'Player Pools' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id as 'all' | 'squad' | 'pool')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
                    filter === t.id
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search squad or player IGN..."
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#121216] border border-zinc-800 rounded-md text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-red-600"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        {squads.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {squads.map((squad) => (
              <div
                key={squad.id}
                className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-red-500" />
                      <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                        {squad.squadName}
                      </h2>
                    </div>
                    <span className="font-mono text-xs text-zinc-400 tabular-nums">
                      {squad.players.length} Players
                    </span>
                  </div>

                  <ul className="space-y-2.5">
                    {squad.players.map((ign) => {
                      const img = portraitByIgn.get(ign.trim().toUpperCase());
                      const mvpWins = achievements.filter(
                        (a) =>
                          a.mvpIgn.trim().toUpperCase() ===
                          ign.trim().toUpperCase(),
                      ).length;
                      return (
                        <li
                          key={`${squad.id}-${ign}`}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-md bg-[#09090C] border border-zinc-800/70"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded overflow-hidden border border-zinc-800 bg-[#121218] shrink-0 flex items-center justify-center">
                              {img ? (
                                <img
                                  src={img}
                                  alt={ign}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover object-top"
                                />
                              ) : (
                                <img
                                  src={EVIL_LOGO_URL}
                                  alt="Evil Nation"
                                  referrerPolicy="no-referrer"
                                  className="w-5 h-5 object-contain opacity-75"
                                />
                              )}
                            </div>
                            <span className="text-sm font-semibold text-zinc-100 truncate">
                              {ign}
                            </span>
                          </div>
                          {mvpWins > 0 && (
                            <span className="font-mono text-[11px] text-amber-400 shrink-0 tabular-nums">
                              {mvpWins} MVP
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}

        {pools.length > 0 && (
          <div className="space-y-6">
            <h2 className="font-display text-2xl font-bold text-white tracking-tight">
              Division Player Pools
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {pools.map((pool) => (
                <div
                  key={pool.id}
                  className={`border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 ${
                    pool.id === 'pool-boys' ? 'lg:col-span-2' : 'lg:col-span-1'
                  }`}
                >
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-zinc-800">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-red-500" />
                      <h3 className="font-display text-xl font-bold text-white">
                        {pool.squadName}
                      </h3>
                    </div>
                    <span className="font-mono text-xs text-zinc-400 tabular-nums">
                      {pool.players.length} Players
                    </span>
                  </div>
                  <div
                    className={`grid gap-2.5 ${
                      pool.id === 'pool-boys'
                        ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
                        : 'grid-cols-1'
                    }`}
                  >
                    {pool.players.map((ign) => (
                      <div
                        key={`${pool.id}-${ign}`}
                        className="px-3 py-2 rounded bg-[#09090C] border border-zinc-800/70 text-sm font-medium text-zinc-100 truncate"
                      >
                        {ign}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
