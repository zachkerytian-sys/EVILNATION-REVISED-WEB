import { ArrowLeft, ArrowRight, ShieldCheck, Trophy, Users } from 'lucide-react';
import {
  EVIL_LOGO_URL,
  ORG_CORE_VALUES,
  ORG_MISSION_AUTHOR,
  ORG_MISSION_PARAGRAPHS,
  TRAINING_FACILITY_IMG_URL,
} from '../data/evilNationDefaults';
import type { PageId } from '../types';

interface AboutPageProps {
  totalPlayers: number;
  totalSquads: number;
  totalAchievements: number;
  onNavigate: (page: PageId, anchor?: string) => void;
}

export function AboutPage({
  totalPlayers,
  totalSquads,
  totalAchievements,
  onNavigate,
}: AboutPageProps) {
  return (
    <main className="pb-24">
      <section className="relative border-b border-zinc-800 bg-[#0A0A0E] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none"
          style={{ backgroundImage: `url(${TRAINING_FACILITY_IMG_URL})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0E] via-[#0A0A0E]/80 to-[#0A0A0E]/65 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
          <button
            type="button"
            onClick={() => onNavigate('home', 'top')}
            className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Evil Nation HQ
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-mono tracking-wider text-red-500 uppercase mb-2">
                Organization Profile
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                About EVIL NATION
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 mt-4 max-w-2xl leading-relaxed">
                Founded by EVIL•BOSS (Boss Boyoy) and co-led by EVIL•CLAIR,
                Evil Nation is a structured competitive Teamfight organization
                built around disciplined 5v5 Fighting Field execution, strict
                anti-cheat enforcement, and unified Boys & Girls divisions.
              </p>
            </div>
            <div className="lg:col-span-4 flex justify-start lg:justify-end">
              <img
                src={EVIL_LOGO_URL}
                alt="Evil Nation official emblem"
                referrerPolicy="no-referrer"
                className="w-36 h-36 object-contain drop-shadow-[0_14px_30px_rgba(220,38,38,0.3)]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6">
            <Users className="w-5 h-5 text-red-500 mb-3" />
            <h2 className="font-display text-2xl font-bold text-white mb-2">
              {totalPlayers} Active Players · {totalSquads} Squads
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              From Superteam and Mainteam Boys & Girls to Team 1, Team 2, and
              Sub Team, every player earns their slot through verified tryouts
              and disciplined comms.
            </p>
          </div>

          <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6">
            <ShieldCheck className="w-5 h-5 text-red-500 mb-3" />
            <h2 className="font-display text-2xl font-bold text-white mb-2">
              Fair-Play Competitive Standard
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Zero macro tolerance, full team voice communications, and a strict
              6-game Fighting Field rotation across Forgotten, Wheat, and Old
              Town.
            </p>
          </div>

          <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6">
            <Trophy className="w-5 h-5 text-red-500 mb-3" />
            <h2 className="font-display text-2xl font-bold text-white mb-2">
              {totalAchievements}+ Verified Match Victories
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Every official win screenshot and MVP stat line is preserved in
              our public archive alongside active sponsor partnerships with
              EVIL•YAADS, EVIL•MAEDEN, and EVIL•ELVIS.
            </p>
          </div>
        </div>

        {/* Official Mission Statement */}
        <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 sm:p-10">
          <div className="max-w-4xl">
            <p className="text-xs font-mono tracking-wider text-red-500 uppercase mb-2">
              EVILNATION Charter
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-6">
              OUR MISSION
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-zinc-300 leading-relaxed">
              {ORG_MISSION_PARAGRAPHS.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <p className="mt-6 pt-5 border-t border-zinc-800/80 text-sm font-semibold text-white">
              — {ORG_MISSION_AUTHOR}
            </p>
          </div>
        </div>

        {/* Official Core Values */}
        <div>
          <div className="mb-6">
            <p className="text-xs font-mono tracking-wider text-red-500 uppercase mb-1.5">
              Standards of the Organization
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
              OUR CORE VALUES
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ORG_CORE_VALUES.map((value) => (
              <div
                key={value.number}
                className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 flex flex-col justify-between hover:border-red-600/50 transition-colors"
              >
                <div>
                  <div className="flex items-baseline gap-2.5 mb-3">
                    <span className="font-mono text-sm font-bold text-red-500 tabular-nums">
                      {value.number}.
                    </span>
                    <h3 className="font-display text-2xl font-bold text-white tracking-tight">
                      {value.title}
                    </h3>
                  </div>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 aspect-video lg:aspect-auto">
            <img
              src={TRAINING_FACILITY_IMG_URL}
              alt="Evil Nation tactical briefing room"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div>
              <p className="text-xs font-mono text-red-500 uppercase mb-2">
                Competitive Operations
              </p>
              <h2 className="font-display text-3xl font-bold text-white tracking-tight mb-3">
                Ready to Scrim or Represent EVIL•?
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Opposing crews can book official 6-game scrimmages directly
                through the Fighting Field Scrimmage Hub, while individual
                players can submit their enlistment profile for officer
                evaluation.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('scrimmage')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
              >
                Schedule Scrimmage
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('join')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border border-zinc-700 text-zinc-200 rounded-md hover:border-red-600 hover:text-white transition-colors cursor-pointer"
              >
                Apply to Join Crew
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
