export interface DemoEventSeed {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  daysAhead: number;
  utcHour: number;
  ticketPrice: number;
  seatsAvailable: number;
}

export const DEMO_EVENT_CODE_PREFIX = 'DEMO-2026-';

export const DEMO_EVENTS_CATALOG: readonly DemoEventSeed[] = [
  {
    eventCode: 'DEMO-2026-01',
    name: 'Arijit & Friends Acoustic Night',
    venue: 'Jio World Garden, BKC, Mumbai',
    category: 'concert',
    daysAhead: 6,
    utcHour: 14,
    ticketPrice: 1499.0,
    seatsAvailable: 250,
  },
  {
    eventCode: 'DEMO-2026-02',
    name: 'Indore Indie Music & Food Festival',
    venue: 'Labhganga Exhibition Ground, Indore',
    category: 'festival',
    daysAhead: 9,
    utcHour: 11,
    ticketPrice: 799.0,
    seatsAvailable: 180,
  },
  {
    eventCode: 'DEMO-2026-03',
    name: 'GenAI & Distributed Systems Summit',
    venue: 'BIEC Convention Centre, Bengaluru',
    category: 'conference',
    daysAhead: 12,
    utcHour: 4,
    ticketPrice: 2499.0,
    seatsAvailable: 150,
  },
  {
    eventCode: 'DEMO-2026-04',
    name: 'Midnight Comedy Collective Live',
    venue: 'Kamani Auditorium, Mandi House, Delhi',
    category: 'comedy',
    daysAhead: 14,
    utcHour: 14,
    ticketPrice: 599.0,
    seatsAvailable: 120,
  },
  {
    eventCode: 'DEMO-2026-05',
    name: 'Pune Half Marathon & Run Expo',
    venue: 'Balewadi Sports Complex, Pune',
    category: 'sports',
    daysAhead: 17,
    utcHour: 1,
    ticketPrice: 650.0,
    seatsAvailable: 90,
  },
  {
    eventCode: 'DEMO-2026-06',
    name: 'Dastangoi & Modern Stage Theatre',
    venue: 'Prithvi Theatre, Juhu, Mumbai',
    category: 'theatre',
    daysAhead: 19,
    utcHour: 13,
    ticketPrice: 499.0,
    seatsAvailable: 75,
  },
  {
    eventCode: 'DEMO-2026-07',
    name: 'Deccan Contemporary Art & Print Fair',
    venue: 'Raja Dinkar Kelkar Precinct, Pune',
    category: 'art',
    daysAhead: 21,
    utcHour: 6,
    ticketPrice: 350.0,
    seatsAvailable: 60,
  },
  {
    eventCode: 'DEMO-2026-08',
    name: 'Malwa Pottery & Natural Dye Workshop',
    venue: 'Brilliant Convention Centre, Indore',
    category: 'workshop',
    daysAhead: 24,
    utcHour: 5,
    ticketPrice: 899.0,
    seatsAvailable: 18,
  },
  {
    eventCode: 'DEMO-2026-09',
    name: 'TypeScript & PostgreSQL Architecture Lab',
    venue: 'Koramangala Startup Hub, Bengaluru',
    category: 'conference',
    daysAhead: 27,
    utcHour: 5,
    ticketPrice: 1299.0,
    seatsAvailable: 15,
  },
  {
    eventCode: 'DEMO-2026-10',
    name: 'Delhi Classical Sitar & Tabla Recital',
    venue: 'India Habitat Centre, Lodhi Road, Delhi',
    category: 'concert',
    daysAhead: 30,
    utcHour: 13,
    ticketPrice: 999.0,
    seatsAvailable: 12,
  },
  {
    eventCode: 'DEMO-2026-11',
    name: 'Sunburn Sunset Electronic Session',
    venue: 'Mahalaxmi Racecourse, Mumbai',
    category: 'festival',
    daysAhead: 33,
    utcHour: 12,
    ticketPrice: 1799.0,
    seatsAvailable: 5,
  },
  {
    eventCode: 'DEMO-2026-12',
    name: 'Champions League Futsal Finals',
    venue: 'Kanteerava Indoor Stadium, Bengaluru',
    category: 'sports',
    daysAhead: 36,
    utcHour: 12,
    ticketPrice: 549.0,
    seatsAvailable: 2,
  },
  {
    eventCode: 'DEMO-2026-13',
    name: 'Intimate Black-Box Improv Theatre',
    venue: 'Abhivyakti Studio, Indore',
    category: 'theatre',
    daysAhead: 39,
    utcHour: 13,
    ticketPrice: 399.0,
    seatsAvailable: 2,
  },
  {
    eventCode: 'DEMO-2026-14',
    name: 'AI Builders Founders Fireside (Sold Out)',
    venue: 'CyberHub Arena, Delhi NCR',
    category: 'conference',
    daysAhead: 42,
    utcHour: 11,
    ticketPrice: 1999.0,
    seatsAvailable: 0,
  },
];

export function computeFutureEventDate(
  daysAhead: number,
  utcHour: number,
  baseNow = new Date(),
): string {
  const target = new Date(baseNow.getTime() + daysAhead * 86_400_000);
  target.setUTCHours(utcHour, 0, 0, 0);
  return target.toISOString();
}
