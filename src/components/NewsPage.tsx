import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Newspaper, Pin, X } from 'lucide-react';
import type { NewsCategory, NewsPost, PageId } from '../types';

interface NewsPageProps {
  news: NewsPost[];
  isAdmin: boolean;
  onNavigate: (page: PageId, anchor?: string) => void;
}

const CATEGORIES: ('All' | NewsCategory)[] = [
  'All',
  'Announcement',
  'Roster',
  'Match Recap',
  'Event',
];

export function NewsPage({ news, isAdmin, onNavigate }: NewsPageProps) {
  const [category, setCategory] = useState<'All' | NewsCategory>('All');
  const [selectedPost, setSelectedPost] = useState<NewsPost | null>(null);

  const filtered = useMemo(
    () =>
      [...news]
        .filter((n) => (category === 'All' ? true : n.category === category))
        .sort(
          (a, b) =>
            Number(b.pinned) - Number(a.pinned) ||
            a.displayOrder - b.displayOrder,
        ),
    [news, category],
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
                Evil Nation Dispatches
              </p>
              <h1
                className="font-display font-bold tracking-tight text-white leading-[1.0]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                News & Official Announcements
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 mt-3 max-w-2xl leading-relaxed">
                Roster moves, Fighting Field rule updates, tournament briefings,
                and community notices from Evil Nation leadership.
              </p>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors cursor-pointer w-fit"
              >
                Publish Announcement
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-800/80 flex items-center gap-1 p-1 bg-[#121216] border border-zinc-800 rounded-md w-fit overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        {filtered.length === 0 ? (
          <div className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-10 text-center">
            <Newspaper className="w-8 h-8 text-zinc-600 mx-auto mb-3" />
            <p className="text-sm text-zinc-300">
              No announcements published in this category yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((post) => (
              <article
                key={post.id}
                className="border border-zinc-800 bg-[#0F0F14] rounded-lg p-6 flex flex-col justify-between hover:border-red-600/50 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs text-zinc-400 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-red-400 font-semibold">
                        {post.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {post.publishedAt}
                      </span>
                    </div>
                    {post.pinned && (
                      <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                        <Pin className="w-3 h-3" />
                        Pinned
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-white tracking-tight mb-2">
                    {post.title}
                  </h2>
                  <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                    {post.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs">
                  <span className="text-zinc-500">By {post.authorIgn}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="inline-flex items-center gap-1.5 font-semibold text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    Read Full Dispatch
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-2xl w-full border border-zinc-800 bg-[#101015] rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span className="text-red-400 font-semibold">
                  {selectedPost.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {selectedPost.publishedAt}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Close dispatch"
                className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <h2 className="font-display text-3xl font-bold text-white tracking-tight">
                {selectedPost.title}
              </h2>
              <p className="text-xs text-zinc-400">
                Issued by {selectedPost.authorIgn}
              </p>
              <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line border-t border-zinc-800 pt-4">
                {selectedPost.body}
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
