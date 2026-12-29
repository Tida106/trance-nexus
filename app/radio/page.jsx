'use client';

import './radio.css';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { useState } from 'react';
import { useTranslation } from '@/lib/useTranslation';
import radio from '@/data/radio.json';
import radioLinks from '@/data/radio-links.json';
import radioEpisodes from '@/data/radio-episodes.json';

// Latest known episode per show (manually maintained weekly); shown as a label on the card.
const latestEp = (name) => (radioEpisodes[name] || []).slice().sort((a, b) => b.date.localeCompare(a.date))[0] || null;
// Display order: ASOT first, then the best-known long-running shows, then the
// rest in catalogue order. (No comparable per-show audience figures exist, so
// this is an editorial order, not a measured ranking.)
const PRIORITY = ['A State of Trance', 'Group Therapy Radio', 'PRISMATIC', 'Future Sound of Egypt', 'Global DJ Broadcast', 'Find Your Harmony'];
const rankOf = (name) => { const k = PRIORITY.indexOf(name); return k === -1 ? PRIORITY.length : k; };
const sortedRadio = radio
  .map((r, i) => ({ r, i }))
  .sort((x, y) => rankOf(x.r.name) - rankOf(y.r.name) || x.i - y.i)
  .map((x) => x.r);

// Neon accent per card (17 shows, no repeats). RGB triplets for rgba(var(--c), a).
const CARD_THEMES = [
  '0, 229, 255',    // cyan
  '255, 61, 242',   // magenta
  '182, 255, 0',    // lime
  '255, 212, 0',    // yellow
  '124, 77, 255',   // violet
  '0, 255, 163',    // mint
  '255, 92, 138',   // coral pink
  '61, 155, 255',   // azure
  '255, 159, 28',   // orange
  '46, 255, 213',   // turquoise
  '211, 107, 255',  // lavender
  '157, 255, 61',   // yellow-green
  '255, 64, 64',    // red
  '255, 140, 200',  // pink
  '255, 200, 120',  // peach
  '90, 200, 255',   // sky
  '255, 128, 96',   // salmon
];

export default function RadioPage() {
  const { t, language } = useTranslation();
  const [selectedTab, setSelectedTab] = useState('all');

  const filteredRadio = selectedTab === 'all'
    ? sortedRadio
    : sortedRadio.filter(r => r.freq === selectedTab);

  return (
    <>
      <Navigation />
      <main id="radio-page" className="relative z-10 min-h-screen pt-[84px] pb-10 md:pb-20 px-4 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="py-5 md:py-12">
            <h1 className="font-bebas text-3xl md:text-5xl tracking-wider text-[#F4E5A8] mb-2">
              {t('radio.title')}
            </h1>
            <div className="w-20 h-1 bg-gradient-to-r from-accent-red via-accent-orange to-transparent" />
          </div>

          {/* Tabs */}
          <div className="flex border-b border-[rgba(212,175,55,0.3)] mb-4 md:mb-8 overflow-x-auto">
            {['all', 'weekly', 'biweekly', 'monthly'].map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={`font-bebas text-xs md:text-sm tracking-widest px-3 md:px-6 py-2 relative transition-colors ${
                  selectedTab === tab
                    ? 'text-accent-peach'
                    : 'text-text-muted hover:text-text-light'
                }`}
              >
                {t(`radio.tabs.${tab}`)}
                {selectedTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-orange" />
                )}
              </button>
            ))}
          </div>

          {/* Radio Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-2 gap-2 md:gap-5">
            {filteredRadio.map((show, i) => {
              const themeIdx = radio.indexOf(show) % CARD_THEMES.length;
              const themeColor = CARD_THEMES[themeIdx];
              return (
              <div
                key={i}
                style={{
                  '--c': themeColor,
                  background: `linear-gradient(135deg, rgba(${themeColor},0.40) 0%, rgba(${themeColor},0.18) 55%, rgba(4,20,36,0.72) 100%)`,
                  borderLeft: `6px solid rgb(${themeColor})`,
                  boxShadow: `0 0 22px rgba(${themeColor},0.33), inset 0 0 18px rgba(${themeColor},0.08)`,
                }}
                className="border border-[rgba(var(--c),0.85)] rounded-xl p-2.5 md:p-5 relative overflow-hidden min-w-0 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[0_0_42px_rgba(var(--c),0.70)]"
              >
                <div
                  className="absolute -right-12 -top-12 w-44 h-44 rounded-full pointer-events-none"
                  style={{ background: `radial-gradient(circle, rgba(${themeColor},0.45) 0%, transparent 70%)` }}
                />
                {(() => {
                  const ep = latestEp(show.name);
                  if (!ep) return null;
                  const [, m, d] = ep.date.split('-');
                  const MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
                  const when = language === 'ja' ? `${Number(m)}/${Number(d)}` : `${Number(d)} ${MON[Number(m) - 1]}`;
                  return (
                    <div className="font-bebas text-[10px] md:text-xs tracking-widest text-white mb-1">
                      {language === 'ja' ? '最新' : 'LATEST'} · EP #{ep.ep} · {when}
                    </div>
                  );
                })()}
                <h3 className="font-bebas text-base md:text-2xl tracking-wide md:tracking-widest text-[#F4E5A8] mb-0.5 md:mb-1 leading-tight">
                  {show.name}
                </h3>
                <div className="text-white font-semibold text-[11px] md:text-sm tracking-wide md:tracking-widest mb-1.5 md:mb-3">
                  by {show.dj}
                </div>

                <div className="flex gap-x-3 gap-y-0.5 flex-wrap text-[11px] md:text-xs text-text-light mb-1.5 md:mb-3">
                  <div>🎵 {show.genre}</div>
                  {show.listeners && (
                    <div>👥 {show.listeners} {t('radio.listeners')}</div>
                  )}
                  <div>📅 {t(`radio.tabs.${show.freq}`)}</div>
                </div>

                <p className="hidden md:block text-sm text-text-light leading-relaxed mb-3">
                  {language === 'ja' ? show.descJa : show.descEn}
                </p>

                <div className="border-t border-white/5 pt-1.5 md:pt-3 flex flex-col gap-1 text-[10px] md:text-xs">
                  {show.sched.map((s, j) => (
                    <div key={j} className="flex justify-between items-center gap-3">
                      <span className="font-bebas text-white tracking-widest">{language === 'ja' ? (s.dayJa || s.day) : s.day}</span>
                      {(language === 'ja' ? (s.timeJa || s.time) : s.time) && (
                        <span className="text-text-light font-mono">{language === 'ja' ? (s.timeJa || s.time) : s.time}</span>
                      )}
                      <span className="text-text-light">
                        {language === 'ja' ? (s.epJa || s.ep) : (s.epEn || s.ep)}
                      </span>
                    </div>
                  ))}
                </div>

                {(() => {
                  const L = radioLinks[show.name] || {};
                  const yt = L.yt || `https://www.youtube.com/results?search_query=${encodeURIComponent(`${show.name} ${show.dj}`)}`;
                  const web = 'web' in L ? L.web : show.url;
                  const ja = language === 'ja';
                  return (
                    <div className="rb-row">
                      <a href={yt} target="_blank" rel="noopener noreferrer" className="rb-yt">
                        <span><span className="rb-eq" aria-hidden="true"><u /><u /><u /><u /></span>{ja ? 'YouTubeで聴く' : 'LISTEN ON YOUTUBE'}</span>
                      </a>
                      {web && (
                        <a href={web} target="_blank" rel="noopener noreferrer" className="rb-web">
                          <span>{ja ? '公式サイト' : 'WEBSITE'}</span>
                        </a>
                      )}
                    </div>
                  );
                })()}
              </div>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
