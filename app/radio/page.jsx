'use client';

import './radio.css';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { useState } from 'react';
import { useTranslation } from '@/lib/useTranslation';
import radio from '@/data/radio.json';

// Neon accent per card (16 shows, no repeats). RGB triplets for rgba(var(--c), a).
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
];

export default function RadioPage() {
  const { t, language } = useTranslation();
  const [selectedTab, setSelectedTab] = useState('all');

  const filteredRadio = selectedTab === 'all'
    ? radio
    : radio.filter(r => r.freq === selectedTab);

  return (
    <>
      <Navigation />
      <main className="relative z-10 min-h-screen pt-[84px] pb-20 px-12">
        <div className="max-w-7xl mx-auto">
          <div className="py-12">
            <h1 className="font-bebas text-5xl tracking-wider text-[#F4E5A8] mb-2">
              {t('radio.title')}
            </h1>
            <div className="w-20 h-1 bg-gradient-to-r from-accent-red via-accent-orange to-transparent" />
          </div>

          {/* Hero Card - ASOT */}
          <div className="featured-rainbow border border-accent-orange/45 rounded-sm p-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center mb-12 relative overflow-hidden">
            <div className="absolute -right-20 -top-20 w-60 h-60 bg-gradient-radial from-accent-orange/20 to-transparent rounded-full pointer-events-none" />
            
            <div>
              <div className="flex items-center gap-2 font-bebas text-xs tracking-widest text-accent-peach mb-3">
                <span>★</span> {t('radio.featured')}
              </div>
              <h2 className="font-bebas text-4xl tracking-widest text-[#F4E5A8] mb-2">
                A State of <span className="text-accent-peach">Trance</span>
              </h2>
              <p className="text-text-light text-sm leading-relaxed mb-4">
                {t('radio.asotDesc')}
              </p>
              <div className="flex gap-2 flex-wrap mb-4">
                {['border-accent-orange/30 bg-accent-orange/5 text-accent-peach',
                  'border-accent-amber/30 bg-accent-amber/5 text-accent-peach',
                  'border-accent-red/30 bg-accent-red/5 text-white',
                ].map((cls, idx) => (
                  <span key={idx} className={`text-xs tracking-widest px-3 py-1 rounded border ${cls}`}>
                    {t('radio.asotTags')[idx]}
                  </span>
                ))}
              </div>
              <a
                href="https://www.astateoftrance.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block font-bebas text-xs tracking-widest px-4 py-2 border border-accent-orange/30 text-accent-peach hover:bg-accent-orange/10 transition-all rounded"
              >
                ▶ {t('radio.officialSite')}
              </a>
            </div>

            <div className="flex items-end justify-end h-20 gap-1">
              {[35, 75, 50, 90, 60, 40, 80, 55, 70, 45].map((height, i) => (
                <div
                  key={i}
                  className="w-2 rounded-t bg-gradient-to-t from-accent-fire via-accent-orange to-accent-amber opacity-85 animate-pulse"
                  style={{
                    height: `${height}%`,
                    animationDelay: `${i * 0.08}s`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* AdSense ad slot 2 */}
          <div className="mb-8 p-4 bg-white/[0.05] border border-[rgba(212,175,55,0.3)] rounded text-center">
            <div id="ad-slot-2" className="min-h-[90px] flex items-center justify-center">
              <p className="text-text-muted text-sm">Advertisement</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-[rgba(212,175,55,0.3)] mb-8">
            {['all', 'weekly', 'biweekly', 'monthly'].map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={`font-bebas text-sm tracking-widest px-6 py-2 relative transition-colors ${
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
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
                className="border border-[rgba(var(--c),0.85)] rounded-xl p-5 relative overflow-hidden transition-all duration-300 hover:translate-y-[-4px] hover:shadow-[0_0_42px_rgba(var(--c),0.70)]"
              >
                <div
                  className="absolute -right-12 -top-12 w-44 h-44 rounded-full pointer-events-none"
                  style={{ background: `radial-gradient(circle, rgba(${themeColor},0.45) 0%, transparent 70%)` }}
                />
                {show.live && (
                  <div className="absolute top-3 right-3 flex items-center gap-2 bg-accent-red/20 border border-accent-red/50 text-[#FFDAD3] px-2 py-1 rounded text-xs tracking-widest font-bebas">
                    <div className="w-1 h-1 rounded-full bg-accent-red animate-pulse" />
                    {t('radio.live')}
                  </div>
                )}

                <div className="font-bebas text-xs tracking-widest text-white mb-1">
                  {show.num}
                </div>
                <h3 className="font-bebas text-2xl tracking-widest text-[#F4E5A8] mb-1">
                  {show.name}
                </h3>
                <div className="text-white font-semibold text-sm tracking-widest mb-3">
                  by {show.dj}
                </div>

                <div className="flex gap-3 flex-wrap text-xs text-text-light mb-3">
                  <div>🎵 {show.genre}</div>
                  {show.listeners && (
                    <div>👥 {show.listeners} {t('radio.listeners')}</div>
                  )}
                  <div>📅 {t(`radio.tabs.${show.freq}`)}</div>
                </div>

                <p className="text-sm text-text-light leading-relaxed mb-3">
                  {language === 'ja' ? show.descJa : show.descEn}
                </p>

                <div className="border-t border-white/5 pt-3 flex flex-col gap-1 text-xs">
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

                {show.url && (
                  <a
                    href={show.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="relative inline-block font-bebas text-sm tracking-widest mt-3 px-5 py-2 rounded-lg font-bold text-[#041424] bg-[rgb(var(--c))] shadow-[0_0_16px_rgba(var(--c),0.53)] transition-all duration-300 hover:brightness-110 hover:shadow-[0_0_26px_rgba(var(--c),0.8)]"
                  >
                    ▶ {t('radio.listen')}
                  </a>
                )}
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
