export interface EventImageMeta {
  src: string;
  attribution: string;
}

/**
 * Deterministic mapping from seeded EventPulse event codes to local photographs.
 */
export const EVENT_IMAGE_BY_CODE: Record<string, EventImageMeta> = {
  'DEMO-2026-01': {
    src: '/images/events/arijit-acoustic-night.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-02': {
    src: '/images/events/indore-indie-festival.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-03': {
    src: '/images/events/genai-systems-summit.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-04': {
    src: '/images/events/midnight-comedy-live.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-05': {
    src: '/images/events/pune-half-marathon.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-06': {
    src: '/images/events/dastangoi-stage-theatre.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-07': {
    src: '/images/events/deccan-art-expo.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-08': {
    src: '/images/events/malwa-pottery-workshop.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-09': {
    src: '/images/events/ts-postgres-lab.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-10': {
    src: '/images/events/delhi-sitar-recital.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-11': {
    src: '/images/events/sunburn-electronic-session.jpg',
    attribution: 'Unsplash (Yvette de Wit / festival crowd stage lighting)',
  },
  'DEMO-2026-12': {
    src: '/images/events/futsal-champions-finals.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-13': {
    src: '/images/events/improv-blackbox-theatre.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
  'DEMO-2026-14': {
    src: '/images/events/ai-founders-fireside.jpg',
    attribution: 'Original EventPulse editorial photography (generated)',
  },
};

export function getEventImageSrc(eventCode?: string, name?: string): string | null {
  if (eventCode) {
    const normalizedCode = eventCode.trim().toUpperCase();
    if (EVENT_IMAGE_BY_CODE[normalizedCode]) {
      return EVENT_IMAGE_BY_CODE[normalizedCode].src;
    }
  }

  if (name) {
    const n = name.toLowerCase();
    if (n.includes('arijit') || n.includes('acoustic')) {
      return '/images/events/arijit-acoustic-night.jpg';
    }
    if (n.includes('sunburn') || n.includes('electronic')) {
      return '/images/events/sunburn-electronic-session.jpg';
    }
    if (n.includes('sitar') || n.includes('tabla')) {
      return '/images/events/delhi-sitar-recital.jpg';
    }
    if (n.includes('marathon')) {
      return '/images/events/pune-half-marathon.jpg';
    }
    if (n.includes('futsal')) {
      return '/images/events/futsal-champions-finals.jpg';
    }
    if (n.includes('comedy')) {
      return '/images/events/midnight-comedy-live.jpg';
    }
    if (n.includes('pottery')) {
      return '/images/events/malwa-pottery-workshop.jpg';
    }
  }

  return null;
}
