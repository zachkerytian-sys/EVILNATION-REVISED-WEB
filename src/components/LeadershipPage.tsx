import { useMemo } from 'react';
import { ArrowLeft, ExternalLink, Shield } from 'lucide-react';
import { EVIL_LOGO_URL } from '../data/evilNationDefaults';
import type { GalleryPhoto, LeadershipMember, PageId } from '../types';

interface LeadershipPageProps {
  leadership: LeadershipMember[];
  photos: GalleryPhoto[];
  onNavigate: (page: PageId, anchor?: string) => void;
}

export function LeadershipPage({
  leadership,
  photos,
  onNavigate,
}: LeadershipPageProps) {
  const photoMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of photos) map.set(p.id, p.imageUrl);
    return map;
  }, [photos]);

  const executive = useMemo(
    () =>
      leadership
        .filter((l) => l.tier === 'executive')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [leadership],
  );
  const division = useMemo(
    () =>
      leadership
        .filter((l) => l.tier === 'division')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [leadership],
  );
  const moderators = useMemo(
    () =>
      leadership
        .filter((l) => l.tier === 'moderator')
        .sort((a, b) => a.displayOrder - b.displayOrder),
    [leadership],
  );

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
                Command Hierarchy
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                Leadership & Division Officers
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 mt-3 max-w-2xl leading-relaxed">
                Executive commanders, infrastructure leads, division leaders,
                and community moderators governing Evil Nation operations.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('players')}
                className="px-4 py-2.5 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded-md hover:border-red-600 hover:text-white transition-colors cursor-pointer"
              >
                View Players Directory
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-4 py-2.5 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
              >
                About Organization
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Executive Command
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Founding authority, operations governance, Discord architecture,
                and visual direction.
              </p>
            </div>
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              {executive.length} Officers
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {executive.map((leader) => {
              const portrait =
                photoMap.get(`lead-${leader.id}`) || leader.photoUrl;
              return (
                <div
                  key={leader.id}
                  className="border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden flex flex-col justify-between hover:border-red-600/50 transition-colors"
                >
                  <div className="relative aspect-[4/5] bg-[#09090C] border-b border-zinc-800 overflow-hidden">
                    {portrait ? (
                      <img
                        src={portrait}
                        alt={`${leader.ign} portrait`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-6">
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
                      <p className="text-xs text-red-400 font-medium mb-1">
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
                        className="inline-flex items-center justify-between w-full px-4 py-2.5 text-xs font-semibold text-zinc-100 border border-zinc-800 rounded-md hover:border-red-600/70 transition-colors"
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
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Division Leaders
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Competitive division commanders maintaining squad discipline and
                match readiness.
              </p>
            </div>
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              {division.length} Leaders
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {division.map((leader) => {
              const portrait =
                photoMap.get(`div-${leader.id}`) || leader.photoUrl;
              return (
                <div
                  key={leader.id}
                  className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 flex items-center gap-4"
                >
                  <div className="w-16 h-16 rounded-md overflow-hidden border border-zinc-800 bg-[#09090C] shrink-0 flex items-center justify-center">
                    {portrait ? (
                      <img
                        src={portrait}
                        alt={leader.ign}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <Shield className="w-6 h-6 text-red-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-red-400 font-medium">
                      {leader.title}
                    </p>
                    <h3 className="font-display text-xl font-bold text-white truncate">
                      {leader.ign}
                    </h3>
                    <p className="text-xs text-zinc-400 line-clamp-2 mt-0.5">
                      {leader.roleDetail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Clan Moderators
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Rule compliance, Girls Division oversight, and official member
                support.
              </p>
            </div>
            <span className="font-mono text-xs text-zinc-500 tabular-nums">
              {moderators.length} Moderators
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {moderators.map((mod) => {
              const portrait = photoMap.get(`mod-${mod.id}`) || mod.photoUrl;
              return (
                <div
                  key={mod.id}
                  className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-5 flex flex-col justify-between"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 rounded-md overflow-hidden border border-zinc-800 bg-[#09090C] shrink-0 flex items-center justify-center">
                      {portrait ? (
                        <img
                          src={portrait}
                          alt={mod.ign}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <img
                          src={EVIL_LOGO_URL}
                          alt="Evil Nation"
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 object-contain opacity-80"
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-zinc-400 mb-1">Moderator</p>
                      <h3 className="font-display text-2xl font-bold text-white tracking-tight">
                        {mod.ign}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                    {mod.roleDetail}
                  </p>
                  {mod.fbUrl && (
                    <a
                      href={mod.fbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
                    >
                      <span>Contact via Facebook</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
