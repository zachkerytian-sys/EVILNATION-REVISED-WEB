import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, Menu, X } from 'lucide-react';
import { EVIL_LOGO_URL } from '../data/evilNationDefaults';
import type { PageId } from '../types';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId, anchor?: string) => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => void;
}

export function Navbar({
  activePage,
  onNavigate,
  user,
  isAdmin,
  onSignIn,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<'org' | 'comp' | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const go = (page: PageId, anchor?: string) => {
    setMobileOpen(false);
    setOpenMenu(null);
    onNavigate(page, anchor);
  };

  const ctaLabel = isAdmin ? 'Admin Console' : user ? 'Account' : 'Admin Sign In';
  const handleCta = () => {
    setMobileOpen(false);
    setOpenMenu(null);
    if (user) {
      onNavigate('admin');
    } else {
      onSignIn();
    }
  };

  const isOrgActive =
    activePage === 'home' ||
    activePage === 'leadership' ||
    activePage === 'news' ||
    activePage === 'about';
  const isCompActive =
    activePage === 'teams' ||
    activePage === 'players' ||
    activePage === 'gallery' ||
    activePage === 'achievements';

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#060608]/95 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark & Crest (Natural Proportions Preserved) */}
        <button
          type="button"
          onClick={() => go('home', 'top')}
          className="inline-flex items-center gap-3 font-display text-2xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-red-500 transition-colors cursor-pointer"
        >
          <img
            src={EVIL_LOGO_URL}
            alt="EVIL NATION emblem"
            referrerPolicy="no-referrer"
            className="w-9 h-9 object-contain shrink-0"
          />
          <span>EVIL NATION</span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation Links (5 Items) */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'org' ? null : 'org'))}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isOrgActive
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span>Organization</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openMenu === 'org' ? 'rotate-180 text-red-500' : ''
                }`}
              />
            </button>
            {openMenu === 'org' && (
              <div className="absolute left-0 top-full mt-3 w-52 border border-zinc-800 bg-[#0C0C10] rounded-lg py-1.5 shadow-2xl">
                <button
                  type="button"
                  onClick={() => go('home', 'top')}
                  className={`block w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'home'
                      ? 'text-red-400 bg-zinc-900/60'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-900/50'
                  }`}
                >
                  Clan HQ Overview
                </button>
                <button
                  type="button"
                  onClick={() => go('leadership')}
                  className={`block w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'leadership'
                      ? 'text-red-400 bg-zinc-900/60'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-900/50'
                  }`}
                >
                  Leadership & Command
                </button>
                <button
                  type="button"
                  onClick={() => go('news')}
                  className={`block w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'news'
                      ? 'text-red-400 bg-zinc-900/60'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-900/50'
                  }`}
                >
                  News & Announcements
                </button>
                <button
                  type="button"
                  onClick={() => go('about')}
                  className={`block w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'about'
                      ? 'text-red-400 bg-zinc-900/60'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-900/50'
                  }`}
                >
                  About EVIL NATION
                </button>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'comp' ? null : 'comp'))}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                isCompActive
                  ? 'text-red-500 underline underline-offset-8 decoration-2'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span>Teams</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  openMenu === 'comp' ? 'rotate-180 text-red-500' : ''
                }`}
              />
            </button>
            {openMenu === 'comp' && (
              <div className="absolute left-0 top-full mt-3 w-52 border border-zinc-800 bg-[#0C0C10] rounded-lg py-1.5 shadow-2xl">
                <button
                  type="button"
                  onClick={() => go('teams')}
                  className={`block w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'teams'
                      ? 'text-red-400 bg-zinc-900/60'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-900/50'
                  }`}
                >
                  Teamfight Squads
                </button>
                <button
                  type="button"
                  onClick={() => go('players')}
                  className={`block w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'players'
                      ? 'text-red-400 bg-zinc-900/60'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-900/50'
                  }`}
                >
                  Players Directory
                </button>
                <button
                  type="button"
                  onClick={() => go('gallery')}
                  className={`block w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'gallery'
                      ? 'text-red-400 bg-zinc-900/60'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-900/50'
                  }`}
                >
                  Jersey Shoot Gallery
                </button>
                <button
                  type="button"
                  onClick={() => go('achievements')}
                  className={`block w-full text-left px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    activePage === 'achievements'
                      ? 'text-red-400 bg-zinc-900/60'
                      : 'text-zinc-300 hover:text-white hover:bg-zinc-900/50'
                  }`}
                >
                  Match Achievements
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => go('scrimmage')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'scrimmage'
                ? 'text-red-500 underline underline-offset-8 decoration-2'
                : 'hover:text-white'
            }`}
          >
            Scrimmages
          </button>

          <button
            type="button"
            onClick={() => go('tournaments')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'tournaments'
                ? 'text-red-500 underline underline-offset-8 decoration-2'
                : 'hover:text-white'
            }`}
          >
            Tournaments
          </button>

          <button
            type="button"
            onClick={() => go('join')}
            className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activePage === 'join'
                ? 'text-red-500 underline underline-offset-8 decoration-2'
                : 'hover:text-white'
            }`}
          >
            Join Crew
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleCta}
            className={`hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activePage === 'admin'
                ? 'bg-zinc-100 text-zinc-950 hover:bg-white'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            {ctaLabel}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-zinc-800 bg-[#0A0A0E] px-4 py-4 space-y-1.5 max-h-[80vh] overflow-y-auto">
          <button
            type="button"
            onClick={() => go('home', 'top')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Home · Clan HQ
          </button>
          <button
            type="button"
            onClick={() => go('leadership')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Leadership & Divisions
          </button>
          <button
            type="button"
            onClick={() => go('teams')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Teamfight Squads
          </button>
          <button
            type="button"
            onClick={() => go('players')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Players Directory
          </button>
          <button
            type="button"
            onClick={() => go('gallery')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Jersey Shoot Gallery
          </button>
          <button
            type="button"
            onClick={() => go('scrimmage')}
            className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-red-400 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Scrimmages
          </button>
          <button
            type="button"
            onClick={() => go('tournaments')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Tournaments
          </button>
          <button
            type="button"
            onClick={() => go('achievements')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Match Achievements
          </button>
          <button
            type="button"
            onClick={() => go('news')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            News & Announcements
          </button>
          <button
            type="button"
            onClick={() => go('join')}
            className="block w-full text-left px-3 py-2.5 text-sm font-semibold text-red-400 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            Join Crew
          </button>
          <button
            type="button"
            onClick={() => go('about')}
            className="block w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800/60 rounded-md cursor-pointer"
          >
            About EVIL NATION
          </button>
          <div className="pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={handleCta}
              className="w-full px-4 py-2.5 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer"
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
