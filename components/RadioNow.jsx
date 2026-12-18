'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import radioData from '@/data/radio.json';

// Featured shows in priority order, with the release slot in JST
// (day 0 = Sunday). Statement! Radio's slot is based on its observed
// release (Friday morning JST); the other slots follow data/radio.json.
const FEATURED = [
  { name: 'A State of Trance', day: 5, hour: 4 },
  { name: 'Group Therapy Radio', day: 6, hour: 4 },
  { name: 'Statement! Radio', day: 5, hour: 5 },
  { name: 'Resonation Radio', day: 4, hour: 4 },
  { name: 'Future Sound of Egypt', day: 4, hour: 6 },
  { name: 'GO On Air', day: 2, hour: 2 },
];

const DAYS_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DAYS_JA = ['日曜', '月曜', '火曜', '水曜', '木曜', '金曜', '土曜'];

// Hours since the show's most recent release slot, in JST.
function hoursSinceRelease(nowMs, day, hour) {
  const jst = new Date(nowMs + 9 * 3600 * 1000);
  const nowHours = jst.getUTCDay() * 24 + jst.getUTCHours() + jst.getUTCMinutes() / 60;
  let diff = nowHours - (day * 24 + hour);
  if (diff < 0) diff += 7 * 24;
  return diff;
}

export default function RadioNow({ isJA }) {
  const [items, setItems] = useState(null);

  useEffect(() => {
    const now = Date.now();
    const jstToday = new Date(now + 9 * 3600 * 1000).getUTCDay();
    const list = FEATURED.map((f, i) => {
      const show = radioData.find(s => s.name === f.name);
      if (!show) return null;
      const since = hoursSinceRelease(now, f.day, f.hour);
      // Calendar-day distance in JST; a slot later today counts as last week's.
      const dayAgo = (jstToday - f.day + 7) % 7;
      const daysAgo = dayAgo === 0 && since > 24 ? 7 : dayAgo;
      return { show, f, since, priority: i, daysAgo };
    })
      .filter(Boolean);
    // Most recent first (calendar distance in JST), then priority order.
    list.sort((a, b) => a.daysAgo - b.daysAgo || a.priority - b.priority);
    setItems(list.slice(0, 3));
  }, []);

  const label = (it) => {
    if (it.daysAgo === 0) return isJA ? '今日の新着' : 'NEW TODAY';
    if (it.daysAgo === 1) return isJA ? '昨日' : 'YESTERDAY';
    return isJA ? DAYS_JA[it.f.day] : DAYS_EN[it.f.day];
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
              {items.map(it => (
                <Link key={it.show.name} href="/radio" className="rn-card flex items-center gap-4">
                  <span className="rn-play" aria-hidden="true">▶</span>
                  <span className="min-w-0">
                    <span className="rn-when block font-bebas text-sm tracking-[0.18em]">{label(it)}</span>
                    <span className="rn-name block font-bebas text-2xl tracking-[0.06em] leading-tight">{it.show.name}</span>
                    <span className="rn-dj block text-sm">{it.show.dj}</span>
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
