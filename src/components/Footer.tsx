import { EVIL_LOGO_URL } from '../data/evilNationDefaults';
import type { PageId } from '../types';

interface FooterProps {
  onNavigate: (page: PageId, anchor?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-zinc-800/90 bg-[#050507]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <img
              src={EVIL_LOGO_URL}
              alt="Evil Nation crest"
              referrerPolicy="no-referrer"
              className="w-8 h-8 object-contain shrink-0"
            />
            <div>
              <span className="font-display text-lg font-bold text-white tracking-tight">
                EVIL NATION
              </span>
              <p className="text-xs text-zinc-500">
                Fighting Field Teamfight Division · Established Competitive Clan
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-400">
            <button
              type="button"
              onClick={() => onNavigate('home', 'top')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => onNavigate('leadership')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Leadership
            </button>
            <button
              type="button"
              onClick={() => onNavigate('teams')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Teams
            </button>
            <button
              type="button"
              onClick={() => onNavigate('players')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Players
            </button>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Gallery
            </button>
            <button
              type="button"
              onClick={() => onNavigate('scrimmage')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Scrimmages
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tournaments')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Tournaments
            </button>
            <button
              type="button"
              onClick={() => onNavigate('achievements')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Achievements
            </button>
            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              News
            </button>
            <button
              type="button"
              onClick={() => onNavigate('join')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Join Crew
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              About
            </button>
          </div>
        </div>

        <div className="pt-6 border-t border-zinc-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-zinc-500">
          <p>
            EVIL NATION Esports Organization · Scrimmage Authority: EVIL•BOSS
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="https://www.facebook.com/jhosent.camonias"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-200 transition-colors"
            >
              Support (EVIL•SAI)
            </a>
            <a
              href="https://www.facebook.com/BossBoyoy18"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-200 transition-colors"
            >
              Boss Boyoy
            </a>
            <a
              href="https://www.facebook.com/keisishin.canasa/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-zinc-200 transition-colors"
            >
              EVIL•CLAIR
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
