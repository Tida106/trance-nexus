// Tomorrowland Thailand — the first full-scale Tomorrowland festival in
// Asia, held at Wisdom Valley (Khao Mai Kaew, Bang Lamung, Chon Buri) near
// Pattaya, 11–13 December 2026, under the "Consciencia" theme.

const tomorrowlandThailand = {
  slug: 'tomorrowland-thailand',
  name: 'Tomorrowland Thailand',
  status: 'upcoming',
  category: 'mega',
  region: 'ASIA',
  country: 'TH',

  dates: {
    next: { start: '2026-12-11', end: '2026-12-13' },
    cadence: 'annual',
    note: 'Inaugural edition, 11–13 December 2026, gates 13:00–01:00 each day (sold out)',
  },

  venue: {
    name: 'Wisdom Valley',
    address: 'Khao Mai Kaew, Bang Lamung District, Chon Buri',
    country: 'TH',
    capacity: 50000, // per day, as stated by organisers
  },

  genres: ['trance', 'progressive-trance', 'uplifting-trance'],
  headliners: ['ferry-corsten', 'cosmic-gate', 'aly-and-fila'],
  labels: [],

  editions: [
    { year: 2026, dates: 'December 11–13', note: 'Inaugural edition, first full-scale Tomorrowland in Asia (seven stages)' },
  ],

  guide_post: {
    slug: 'tomorrowland-thailand-2026-trance-ferry-corsten-cosmic-gate',
    en: 'Read our Tomorrowland Thailand trance guide',
    ja: 'Tomorrowland Thailand トランス情報を読む',
  },
  official_url: 'https://thailand.tomorrowland.com/',
  ticket_url: 'https://thailand.tomorrowland.com/en/passes-packages/',
  og_image: '/og/events/tomorrowland-thailand.png',

  en: {
    description:
      'Tomorrowland Thailand is the first full-scale Tomorrowland festival in Asia, held at Wisdom Valley near Pattaya on 11–13 December 2026 across seven stages with more than 50,000 people a day. Trance is led by Ferry Corsten, Cosmic Gate and Aly & Fila, who play the Crystal Garden stage on Friday 11 December. Tickets sold out within an hour of going on sale.',
  },
  ja: {
    description:
      'Tomorrowland Thailandは、アジア初の本格的なTomorrowlandとして、2026年12月11〜13日にパタヤ近郊のWisdom Valleyで開催される。7つのステージに1日5万人以上が集まる見込みで、トランスはFerry Corsten、Cosmic Gate、Aly & Filaが中心。3人は12月11日（金）のCrystal Gardenステージに出演する。チケットは発売から1時間かからずに完売した。',
  },
};

export default tomorrowlandThailand;
