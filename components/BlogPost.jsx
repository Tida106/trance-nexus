'use client';

import Link from 'next/link';
import Navigation from './Navigation';
import Footer from './Footer';
import Breadcrumb from './Breadcrumb';
import GlossaryReferences from './GlossaryReferences';
import { useTranslation } from '@/lib/useTranslation';
import {
  getCategoryForPost,
  getTagsForPost,
} from '@/data/blog/classification';
import { getEmbedsForSlug } from '@/data/blog/embeds';
import { getProductsForSlug } from '@/data/blog/products';
import MusicEmbed from './MusicEmbed';
import NewsletterForm from './NewsletterForm';
import AmazonLink from './AmazonLink';

// Lightweight card for related / prev-next articles
function ArticleCard({ post, isJA }) {
  const c = isJA ? post.ja : post.en;
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block bg-white/[0.05] border border-[rgba(212,175,55,0.3)] rounded-sm overflow-hidden hover:border-accent-orange/50 hover:translate-y-[-3px] hover:shadow-lg transition-all"
    >
      <div className="h-1.5 bg-gradient-to-r from-accent-red via-accent-orange to-accent-amber" />
      <div className="p-4">
        <div className="flex gap-1.5 flex-wrap mb-2">
          {post.tags.slice(0, 2).map(t => (
            <span key={t} className="text-sm px-1.5 py-0.5 rounded border border-accent-orange/25 bg-accent-orange/5 text-accent-peach tracking-widest">
              {t}
            </span>
          ))}
        </div>
        <h3 className="font-bebas text-lg tracking-widest text-[#F4E5A8] mb-2 leading-tight group-hover:text-accent-peach transition-colors line-clamp-2">
          {c.title}
        </h3>
        <p className="text-sm text-text-light leading-relaxed line-clamp-2 mb-3">
          {c.excerpt}
        </p>
        <div className="text-sm text-text-muted tracking-widest">
          {post.date} · {post.readTime} {isJA ? '分' : 'min'}
        </div>
      </div>
    </Link>
  );
}

const GUIDE_TAGS = ['guide', 'what-is', 'analysis', 'tutorial', 'production', 'subgenres'];
const CULTURE_TAGS = ['culture', 'history', 'classics', 'artists', 'all-time-best'];
const NEWS_TAGS = ['events', 'festival', 'asot', 'dreamstate', 'rotterdam', 'tomorrowland'];

// Page colour theme by article type (news is the default)
function themeForTags(tags = []) {
  if (tags.some(x => NEWS_TAGS.includes(x))) return 'news';
  if (tags.some(x => GUIDE_TAGS.includes(x))) return 'guide';
  if (tags.some(x => CULTURE_TAGS.includes(x))) return 'culture';
  return 'news';
}

export default function BlogPost({ post, prevPost, nextPost, related }) {
  const { language } = useTranslation();
  const isJA = language === 'ja';
  const content = isJA ? post.ja : post.en;

  const breadcrumbItems = [
    { label: { en: 'Home',  ja: 'ホーム' }, href: '/' },
    { label: { en: 'Blog',  ja: 'ブログ' }, href: '/blog' },
    { label: { en: post.en.title, ja: post.ja.title }, href: `/blog/${post.slug}` },
  ];

  return (
    <>
      <Navigation />
      <main id="blog-post" data-theme={themeForTags(post.tags)} className="relative z-10 min-h-screen pt-[84px] pb-20 px-12">
        <div className="max-w-3xl lg:max-w-5xl mx-auto">

          {/* Breadcrumb */}
          <div className="pt-8 pb-4">
            <Breadcrumb items={breadcrumbItems} />
          </div>

          {/* Header */}
          <header className="mb-10">
            {(() => {
              const category = getCategoryForPost(post.slug);
              const taxonomyTags = getTagsForPost(post.slug);
              return (
                <div className="flex gap-2 flex-wrap mb-4 items-center">
                  {category && (
                    <Link
                      href={`/category/${category.id}`}
                      className="text-xs tracking-widest font-bebas px-2.5 py-1 rounded bg-accent-orange/20 border border-accent-orange text-accent-peach hover:bg-accent-orange/30 transition-all"
                    >
                      {category.emoji} {isJA ? category.name.ja : category.name.en}
                    </Link>
                  )}
                  {taxonomyTags.map((t) => (
                    <Link
                      key={t.id}
                      href={`/tag/${t.id}`}
                      className="text-xs tracking-widest px-2 py-0.5 rounded border border-accent-orange/30 bg-accent-orange/5 text-accent-peach hover:bg-accent-orange/15 transition-all"
                    >
                      #{isJA ? t.name.ja : t.name.en}
                    </Link>
                  ))}
                </div>
              );
            })()}

            <h1 className="font-bebas text-4xl md:text-5xl tracking-wider text-[#F4E5A8] mb-4 leading-tight">
              {content.title}
            </h1>
            <div className="w-20 h-1 bg-gradient-to-r from-accent-red via-accent-orange to-transparent mb-4" />

            <p className="text-text-light text-base leading-relaxed mb-5">
              {content.description}
            </p>

            <div className="flex gap-6 text-xs text-text-muted tracking-widest">
              <span>📅 {post.date}</span>
              <span>⏱ {post.readTime} {isJA ? '分で読める' : 'min read'}</span>
            </div>
          </header>

          {/* Article body */}
          <article className="space-y-10">
            {content.content.map((section, i) => (
              <section key={i}>
                <h2 className="font-bebas text-2xl tracking-widest text-[#F4E5A8] mb-4">
                  {section.heading}
                </h2>
                <div
                  className="text-text-light text-xl leading-relaxed font-barlow"
                  dangerouslySetInnerHTML={{ __html: section.body }}
                />
              </section>
            ))}
          </article>

          {/* Ranked-list block — present only on All-Time Best canon
              articles that supply a structured `tracks` field on the
              post root. Schema:
                tracks: [{
                  rank, artist, artistSlug?, title, label, year, genre,
                  review: { en, ja }
                }, ...]
              The review object is the only language-dependent field;
              everything else is shared metadata. The [slug] route
              picks up the same field to emit ItemList + MusicRecording
              JSON-LD on top of the existing BlogPosting schema. */}
          {Array.isArray(post.tracks) && post.tracks.length > 0 && (
            <section className="mt-12 pt-8 border-t border-[rgba(212,175,55,0.3)]">
              <h2 className="font-bebas text-3xl tracking-widest text-[#F4E5A8] mb-2">
                {isJA ? 'ランキング' : 'The Ranked List'}
              </h2>
              <div className="w-16 h-0.5 bg-gradient-to-r from-accent-red to-accent-orange mb-6" />
              <ol className="space-y-5">
                {post.tracks.map((t) => {
                  const review = t.review?.[language] || t.review?.en || '';
                  // Search-URL listen buttons. We deliberately avoid
                  // shipping platform IDs (no fabricated track IDs) —
                  // the buttons hand off to platform search using the
                  // artist + title pair, which is already verified
                  // metadata. Strip any common feat. / pres. / x
                  // collaboration cruft from the artist field for
                  // the search query so platform search engines
                  // don't have to disambiguate against featured
                  // artists in the search box.
                  const cleanArtist = (t.artist || '')
                    .replace(/\s+(feat\.|featuring|pres\.|presents|with|x|&|vs\.?)\s+.*$/i, '')
                    .trim();
                  const q = `${cleanArtist} ${t.title}`.trim();
                  const spotifyHref = `https://open.spotify.com/search/${encodeURIComponent(q)}`;
                  const youtubeHref = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
                  return (
                    <li
                      key={t.rank}
                      className="bg-white/[0.05] border border-[rgba(212,175,55,0.3)] rounded-sm p-5 hover:border-accent-orange/40 transition-colors"
                    >
                      <div className="flex items-baseline gap-4 mb-2">
                        <span className="font-bebas text-3xl tracking-wider text-[#F4E5A8] shrink-0">
                          #{t.rank}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="font-bebas text-lg tracking-widest text-white leading-tight">
                            {t.artistSlug ? (
                              <Link href={`/artists/${t.artistSlug}`} className="hover:text-accent-peach transition-colors">
                                {t.artist}
                              </Link>
                            ) : (
                              <span>{t.artist}</span>
                            )}
                            <span className="text-text-light"> — </span>
                            <span className="italic">&ldquo;{t.title}&rdquo;</span>
                          </div>
                          <div className="text-xs text-text-muted tracking-widest mt-1 flex flex-wrap gap-x-3 gap-y-1">
                            <span>{t.label}</span>
                            <span>·</span>
                            <span>{t.year}</span>
                            {t.genre && (
                              <>
                                <span>·</span>
                                <span className="text-accent-peach">{t.genre}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      {review && (
                        <p className="text-xl text-text-light leading-relaxed font-barlow mt-3 pl-0 md:pl-12">
                          {review}
                        </p>
                      )}
                      <div className="mt-4 pl-0 md:pl-12 flex flex-wrap gap-2">
                        <a
                          href={spotifyHref}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          aria-label={`${isJA ? 'Spotifyで検索' : 'Search Spotify'}: ${q}`}
                          className="inline-flex items-center gap-1.5 font-bebas text-xs tracking-widest px-3 py-1.5 rounded border border-accent-orange/40 bg-accent-orange/5 text-accent-peach hover:bg-accent-orange/15 hover:border-accent-orange transition-colors"
                        >
                          <span aria-hidden="true">▶</span>
                          <span>{isJA ? 'Spotifyで聴く' : 'Listen on Spotify'}</span>
                        </a>
                        <a
                          href={youtubeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${isJA ? 'YouTubeで検索' : 'Search YouTube'}: ${q}`}
                          className="inline-flex items-center gap-1.5 font-bebas text-xs tracking-widest px-3 py-1.5 rounded border border-[rgba(212,175,55,0.3)] bg-white/[0.05] text-text-light hover:bg-accent-orange/10 hover:border-accent-orange/40 hover:text-accent-peach transition-colors"
                        >
                          <span aria-hidden="true">📺</span>
                          <span>{isJA ? 'YouTube' : 'YouTube'}</span>
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          {/* Featured Tracks — posts with a free-form `featuredTracks`
              array (e.g. monthly-charts entries, which discuss tracks
              in prose rather than a structured ranked list). Each
              entry renders a card with Spotify + YouTube search-URL
              hand-off buttons, mirroring the listen buttons on the
              All-Time Best canon's tracks[] cards. We deliberately
              don't ship platform IDs here either — the search hand-off
              is the no-fabrication path. */}
          {Array.isArray(post.featuredTracks) && post.featuredTracks.length > 0 && (
            <section className="mt-12 pt-8 border-t border-[rgba(212,175,55,0.3)]">
              <h2 className="font-bebas text-2xl tracking-widest text-[#F4E5A8] mb-2">
                {isJA ? 'この記事で取り上げたトラック' : 'Featured Tracks'}
              </h2>
              <div className="w-12 h-0.5 bg-gradient-to-r from-accent-red to-accent-orange mb-5" />
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {post.featuredTracks.map((t, i) => {
                  const cleanArtist = (t.artist || '')
                    .replace(/\s+(feat\.|featuring|pres\.|presents|with|x|&|vs\.?)\s+.*$/i, '')
                    .trim();
                  const q = `${cleanArtist} ${t.title}`.trim();
                  const spotifyHref = `https://open.spotify.com/search/${encodeURIComponent(q)}`;
                  const youtubeHref = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
                  return (
                    <li
                      key={i}
                      className="bg-white/[0.05] border border-[rgba(212,175,55,0.3)] rounded-sm p-4 hover:border-accent-orange/40 transition-colors"
                    >
                      <div className="font-bebas text-base tracking-widest text-white leading-tight mb-1">
                        <span>{t.artist}</span>
                        <span className="text-text-light"> — </span>
                        <span className="italic">&ldquo;{t.title}&rdquo;</span>
                      </div>
                      {(t.label || t.genre) && (
                        <div className="text-sm text-text-muted tracking-widest mb-3 flex flex-wrap gap-x-2 gap-y-1">
                          {t.label && <span>{t.label}</span>}
                          {t.label && t.genre && <span>·</span>}
                          {t.genre && <span className="text-accent-peach">{t.genre}</span>}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <a
                          href={spotifyHref}
                          target="_blank"
                          rel="noopener noreferrer sponsored"
                          aria-label={`${isJA ? 'Spotifyで検索' : 'Search Spotify'}: ${q}`}
                          className="inline-flex items-center gap-1.5 font-bebas text-xs tracking-widest px-3 py-1.5 rounded border border-accent-orange/40 bg-accent-orange/5 text-accent-peach hover:bg-accent-orange/15 hover:border-accent-orange transition-colors"
                        >
                          <span aria-hidden="true">▶</span>
                          <span>{isJA ? 'Spotifyで聴く' : 'Listen on Spotify'}</span>
                        </a>
                        <a
                          href={youtubeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${isJA ? 'YouTubeで検索' : 'Search YouTube'}: ${q}`}
                          className="inline-flex items-center gap-1.5 font-bebas text-xs tracking-widest px-3 py-1.5 rounded border border-[rgba(212,175,55,0.3)] bg-white/[0.05] text-text-light hover:bg-accent-orange/10 hover:border-accent-orange/40 hover:text-accent-peach transition-colors"
                        >
                          <span aria-hidden="true">📺</span>
                          <span>YouTube</span>
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {(() => {
            const embeds = getEmbedsForSlug(post.slug);
            if (embeds.length === 0) return null;
            return (
              <section className="mt-12 pt-8 border-t border-[rgba(212,175,55,0.3)]">
                <h2 className="font-bebas text-2xl tracking-widest text-[#F4E5A8] mb-2">
                  {isJA ? '関連楽曲' : 'Related Tracks'}
                </h2>
                <div className="w-12 h-0.5 bg-gradient-to-r from-accent-red to-accent-orange mb-5" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {embeds.map((e, i) => (
                    <MusicEmbed key={i} {...e} />
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Amazon affiliate gear cards — all routed to amazon.co.jp
              + the sacredjapan-22 tag regardless of UI language. The
              ja/en split in data/blog/products.js drives caption
              language only; the destination URL is identical. A slug
              with only a JA array simply renders nothing on English
              pages. */}
          {(() => {
            const products = getProductsForSlug(post.slug, language);
            if (products.length === 0) return null;
            return (
              <section className="mt-12 pt-8 border-t border-[rgba(212,175,55,0.3)]">
                <h2 className="font-bebas text-2xl tracking-widest text-[#F4E5A8] mb-2">
                  {isJA ? '関連商品' : 'Recommended Gear'}
                </h2>
                <div className="w-12 h-0.5 bg-gradient-to-r from-accent-red to-accent-orange mb-5" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products.map((p, i) => (
                    <AmazonLink key={p.asin || i} {...p} />
                  ))}
                </div>
              </section>
            );
          })()}

          {/* Article-end affiliate disclosure — only when this post
              actually carried Amazon products in the current locale.
              Required by Amazon Associates program ToS in both regions
              and by Japanese display-rules guidance (景品表示法 /
              ステマ規制) on the JA side. */}
          {(() => {
            if (getProductsForSlug(post.slug, language).length === 0) return null;
            return (
              <aside
                role="note"
                aria-label={isJA ? 'アフィリエイトに関する注記' : 'Affiliate disclosure'}
                className="mt-10 px-4 py-3 rounded border border-[rgba(212,175,55,0.3)] bg-white/[0.05] text-xs text-text-muted leading-relaxed"
              >
                {isJA
                  ? '※ 本記事にはアフィリエイトリンクが含まれています。リンク経由でご購入いただくと、当サイトの運営費の一部となる紹介料を受け取ることがあります。商品の選定は編集判断によるもので、紹介料の有無で内容を変えることはありません。'
                  : 'Disclosure: this article contains affiliate links. We may earn a referral fee on qualifying purchases made through these links — at no extra cost to you. Product picks are editorial; the presence or absence of a referral fee does not influence what we recommend.'}
              </aside>
            );
          })()}

          <GlossaryReferences
            text={[
              post.en.title,
              post.ja.title,
              post.en.description,
              post.ja.description,
              ...post.en.content.map((s) => s.heading + ' ' + s.body),
              ...post.ja.content.map((s) => s.heading + ' ' + s.body),
            ].join(' ')}
          />

          <section className="mt-12 pt-8 border-t border-[rgba(212,175,55,0.3)]">
            <NewsletterForm variant="cta" />
          </section>

          {/* Prev / Next navigation */}
          <nav
            aria-label={isJA ? '前後の記事' : 'Previous and next articles'}
            className="mt-16 pt-8 border-t border-[rgba(212,175,55,0.3)] grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prevPost ? (
              <Link
                href={`/blog/${prevPost.slug}`}
                className="group flex flex-col gap-1 p-4 border border-[rgba(212,175,55,0.3)] rounded-sm hover:border-accent-orange/40 hover:bg-accent-orange/5 transition-all"
              >
                <span className="text-xs text-text-muted tracking-widest">
                  ← {isJA ? '前の記事' : 'Previous'}
                </span>
                <span className="text-sm font-bebas tracking-widest text-white group-hover:text-accent-peach transition-colors line-clamp-2">
                  {isJA ? prevPost.ja.title : prevPost.en.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextPost ? (
              <Link
                href={`/blog/${nextPost.slug}`}
                className="group flex flex-col gap-1 p-4 border border-[rgba(212,175,55,0.3)] rounded-sm hover:border-accent-orange/40 hover:bg-accent-orange/5 transition-all text-right sm:text-right"
              >
                <span className="text-xs text-text-muted tracking-widest">
                  {isJA ? '次の記事' : 'Next'} →
                </span>
                <span className="text-sm font-bebas tracking-widest text-white group-hover:text-accent-peach transition-colors line-clamp-2">
                  {isJA ? nextPost.ja.title : nextPost.en.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </nav>

          {/* Related articles */}
          {related && related.length > 0 && (
            <section className="mt-12">
              <h2 className="font-bebas text-2xl tracking-widest text-[#F4E5A8] mb-2">
                {isJA ? '関連記事' : 'Related Articles'}
              </h2>
              <div className="w-12 h-0.5 bg-gradient-to-r from-accent-red to-accent-orange mb-6" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {related.map(p => (
                  <ArticleCard key={p.slug} post={p} isJA={isJA} />
                ))}
              </div>
            </section>
          )}

          {/* Back to blog */}
          <div className="mt-10 pt-8 border-t border-[rgba(212,175,55,0.3)] flex justify-between items-center">
            <Link
              href="/blog"
              className="font-bebas text-sm tracking-widest px-5 py-2 border border-accent-orange/30 text-accent-peach hover:bg-accent-orange/10 transition-all rounded"
            >
              ← {isJA ? 'ブログ一覧' : 'All Articles'}
            </Link>
            <div className="text-xs text-text-muted tracking-widest">
              TRANCE NEXUS BLOG
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
