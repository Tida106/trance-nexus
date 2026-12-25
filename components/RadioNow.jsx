'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import radioData from '@/data/radio.json';
import episodes from '@/data/radio-episodes.json';

// Featured shows in priority order. The weekly release slot is given in
// Amsterdam local time (day 0 = Sunday), which is how the shows are
// scheduled. Statement! Radio has no published time in data/radio.json;
// its slot follows its observed release (Thursday evening in Europe).
const FEATURED = [
  { name: 'A State of Trance', day: 4, hour: 20 },
  { name: 'Group Therapy Radio', day: 5, hour: 20 },
  { name: 'Statement! Radio', day: 4, hour: 21 },
  { name: 'Resonation Radio', day: 3, hour: 20 },
  { name: 'Future Sound of Egypt', day: 3, hour: 22 },
  { name: 'GO On Air', day: 1, hour: 18 },
];

// Brand colour per show (c = main, l = light end of the gradient, d = dark text/accent).
const COLORS = {
  'A State of Trance': { c: '#2F6BFF', l: '#59C8FF', d: '#1B49C7' },
  'Group Therapy Radio': { c: '#FF3D81', l: '#FF9AC0', d: '#B8205A' },
  'Statement! Radio': { c: '#FF6A00', l: '#FFC233', d: '#C75600' },
  'Resonation Radio': { c: '#A12EE0', l: '#FF6FD8', d: '#7F1FB3' },
  'Future Sound of Egypt': { c: '#D99A00', l: '#FFD84D', d: '#8A6200' },
  'GO On Air': { c: '#E5383B', l: '#FF8A5C', d: '#A31F22' },
};

const SRC_TZ = 'Europe/Amsterdam';
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS_JA = ['日曜', '月曜', '火曜', '水曜', '木曜', '金曜', '土曜'];

// Calendar parts of an instant in a given time zone.
function partsIn(ms, tz) {
  const o = {};
  new Intl.DateTimeFormat('en-US', {
    timeZone: tz, weekday: 'short', year: 'numeric', month: 'numeric',
    day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date(ms)).forEach(p => { o[p.type] = p.value; });
  return {
    wd: WD.indexOf(o.weekday),
    hour: Number(o.hour) + Number(o.minute) / 60,
    dayNum: Math.floor(Date.UTC(o.year, o.month - 1, o.day) / 86400000),
  };
}

export default function RadioNow({ isJA }) {
  const [items, setItems] = useState(null);

  useEffect(() => {
    // Japanese page counts days in Japan time, English page in Dutch time.
    const displayTz = isJA ? 'Asia/Tokyo' : SRC_TZ;
    const now = Date.now();
    const nowDisplay = partsIn(now, displayTz);
    const nowSrc = partsIn(now, SRC_TZ);

    const list = FEATURED.map((f, i) => {
      const show = radioData.find(s => s.name === f.name);
      if (!show) return null;
      // Hours since the most recent release slot (slot not reached yet = last week's).
      let since = (nowSrc.wd * 24 + nowSrc.hour) - (f.day * 24 + f.hour);
      if (since < 0) since += 7 * 24;
      const releaseMs = now - since * 3600 * 1000;
      const rel = partsIn(releaseMs, displayTz);
      // Episode info is matched by release date (Amsterdam calendar day), so a stale entry is never shown as new.
      const relSrc = new Intl.DateTimeFormat('en-CA', { timeZone: SRC_TZ }).format(new Date(releaseMs));
      const ep = (episodes[f.name] || []).find(e => e.date === relSrc) || null;
      return { show, ep, priority: i, daysAgo: nowDisplay.dayNum - rel.dayNum, relWd: rel.wd };
    }).filter(Boolean);

    list.sort((a, b) => a.daysAgo - b.daysAgo || a.priority - b.priority);
    setItems(list.slice(0, 3));
  }, [isJA]);

  const label = (it) => {
    if (it.daysAgo <= 0) return isJA ? '今日の新着' : 'NEW TODAY';
    if (it.daysAgo === 1) return isJA ? '昨日' : 'YESTERDAY';
    return isJA ? DAYS_JA[it.relWd] : WD[it.relWd].toUpperCase();
  };

  return (
    <section id="radio-now" className="relative z-10 px-6 md:px-12 py-8" aria-label={isJA ? '最新のラジオ配信' : 'Fresh radio episodes'}>
      <div className="max-w-7xl mx-auto" style={{ minHeight: 150 }}>
        {items && (
          <>
            <div className="flex items-baseline gap-4 flex-wrap mb-4">
              <h2 className="font-bebas text-3xl md:text-4xl tracking-[0.12em]">
                {isJA ? '最新のラジオ配信' : 'Fresh Episodes'}
              </h2>
              <span className="rn-sub text-base">{isJA ? '今週のトランスラジオ' : 'This week on the radio'}</span>
              <Link href="/radio" className="rn-all ml-auto font-bebas tracking-[0.1em] text-lg">
                {isJA ? 'すべての番組 →' : 'ALL SHOWS →'}
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {items.map(it => {
                const col = COLORS[it.show.name] || COLORS['A State of Trance'];
                const ep = it.ep;
                const special = ep && ep.tag;
                const tag = special ? (isJA ? ep.tagJa : ep.tag) : label(it);
                const title = ep && ep.title ? (isJA ? ep.titleJa : ep.title) : it.show.genre;
                const [, m, d] = ep ? ep.date.split('-') : [];
                const when = ep ? (isJA ? `${Number(m)}/${Number(d)}` : `${Number(d)} ${MONTHS[Number(m) - 1]}`) : '';
                const q = ep ? `${it.show.name} ${String(ep.ep).padStart(3, '0')}` : it.show.name;
                const yt = `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
                return (
                  <a key={it.show.name} href={yt} target="_blank" rel="noopener" className="rn-card rn-v" style={{ '--c': col.c, '--l': col.l, '--d': col.d }}>
                    <span className="rn-tg">{tag}</span>
                    <span className="rn-nm block font-bebas">{it.show.name}</span>
                    <span className="rn-ti block">{title}</span>
                    <span className="rn-mt block">{it.show.dj}{when ? ` · ${when}` : ''}</span>
                    <span className="rn-yt">▶ {isJA ? 'YouTubeで見る' : 'Watch on YouTube'}</span>
                    {ep && (
                      <>
                        <span className="rn-disc" aria-hidden="true" />
                        <span className="rn-dn font-bebas" aria-label={`Episode ${ep.ep}`}>#{String(ep.ep).padStart(3, '0')}</span>
                      </>
                    )}
                  </a>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
