export type ThemeId =
  | 'mercy'
  | 'judgment'
  | 'nature'
  | 'night'
  | 'water'
  | 'city'
  | 'journey'
  | 'light'
  | 'creation'
  | 'paradise'

export interface BackgroundScene {
  id: string
  theme: ThemeId
  image: string
  credit: string
}

/** Royalty-free Unsplash stills — remote only, not committed. */
export const BACKGROUNDS: BackgroundScene[] = [
  {
    id: 'mercy-1',
    theme: 'mercy',
    image:
      'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash mountains',
  },
  {
    id: 'mercy-2',
    theme: 'mercy',
    image:
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash fog hills',
  },
  {
    id: 'judgment-1',
    theme: 'judgment',
    image:
      'https://images.unsplash.com/photo-1534088568598-e01bf44a9e3d?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash storm sky',
  },
  {
    id: 'judgment-2',
    theme: 'judgment',
    image:
      'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash lightning',
  },
  {
    id: 'nature-1',
    theme: 'nature',
    image:
      'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash forest',
  },
  {
    id: 'nature-2',
    theme: 'nature',
    image:
      'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash valley',
  },
  {
    id: 'night-1',
    theme: 'night',
    image:
      'https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash stars',
  },
  {
    id: 'night-2',
    theme: 'night',
    image:
      'https://images.unsplash.com/photo-1507400492013-162706c8c05e?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash milky way',
  },
  {
    id: 'water-1',
    theme: 'water',
    image:
      'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash ocean',
  },
  {
    id: 'water-2',
    theme: 'water',
    image:
      'https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash lake',
  },
  {
    id: 'city-1',
    theme: 'city',
    image:
      'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash night city',
  },
  {
    id: 'city-2',
    theme: 'city',
    image:
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash skyline',
  },
  {
    id: 'journey-1',
    theme: 'journey',
    image:
      'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash road',
  },
  {
    id: 'journey-2',
    theme: 'journey',
    image:
      'https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash desert path',
  },
  {
    id: 'light-1',
    theme: 'light',
    image:
      'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash sunrise',
  },
  {
    id: 'light-2',
    theme: 'light',
    image:
      'https://images.unsplash.com/photo-1497436072909-60f360e1d4b1?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash golden light',
  },
  {
    id: 'creation-1',
    theme: 'creation',
    image:
      'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash earth',
  },
  {
    id: 'creation-2',
    theme: 'creation',
    image:
      'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash nebula',
  },
  {
    id: 'paradise-1',
    theme: 'paradise',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash beach',
  },
  {
    id: 'paradise-2',
    theme: 'paradise',
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1920&q=80',
    credit: 'Unsplash garden light',
  },
]

/** Default theme hints by surah number (1–114). */
export const SURAH_THEMES: Record<number, ThemeId> = {
  1: 'mercy',
  2: 'light',
  3: 'light',
  4: 'journey',
  5: 'nature',
  6: 'creation',
  7: 'creation',
  8: 'journey',
  9: 'journey',
  10: 'water',
  11: 'water',
  12: 'journey',
  13: 'nature',
  14: 'light',
  15: 'creation',
  16: 'nature',
  17: 'night',
  18: 'journey',
  19: 'mercy',
  20: 'light',
  21: 'creation',
  22: 'journey',
  23: 'creation',
  24: 'light',
  25: 'judgment',
  26: 'nature',
  27: 'nature',
  28: 'journey',
  29: 'journey',
  30: 'creation',
  31: 'nature',
  32: 'creation',
  33: 'city',
  34: 'judgment',
  35: 'creation',
  36: 'light',
  37: 'paradise',
  38: 'judgment',
  39: 'light',
  40: 'judgment',
  41: 'creation',
  42: 'mercy',
  43: 'light',
  44: 'night',
  45: 'creation',
  46: 'nature',
  47: 'journey',
  48: 'light',
  49: 'mercy',
  50: 'creation',
  51: 'nature',
  52: 'judgment',
  53: 'night',
  54: 'judgment',
  55: 'paradise',
  56: 'paradise',
  57: 'light',
  58: 'city',
  59: 'judgment',
  60: 'journey',
  61: 'light',
  62: 'light',
  63: 'city',
  64: 'creation',
  65: 'mercy',
  66: 'mercy',
  67: 'creation',
  68: 'nature',
  69: 'judgment',
  70: 'judgment',
  71: 'water',
  72: 'night',
  73: 'night',
  74: 'judgment',
  75: 'judgment',
  76: 'paradise',
  77: 'judgment',
  78: 'creation',
  79: 'judgment',
  80: 'mercy',
  81: 'judgment',
  82: 'judgment',
  83: 'judgment',
  84: 'creation',
  85: 'night',
  86: 'night',
  87: 'light',
  88: 'judgment',
  89: 'light',
  90: 'city',
  91: 'light',
  92: 'night',
  93: 'light',
  94: 'mercy',
  95: 'nature',
  96: 'creation',
  97: 'night',
  98: 'light',
  99: 'judgment',
  100: 'journey',
  101: 'judgment',
  102: 'city',
  103: 'journey',
  104: 'judgment',
  105: 'journey',
  106: 'city',
  107: 'mercy',
  108: 'paradise',
  109: 'journey',
  110: 'light',
  111: 'judgment',
  112: 'light',
  113: 'night',
  114: 'mercy',
}

const KEYWORD_THEMES: Array<{ re: RegExp; theme: ThemeId }> = [
  { re: /\b(mercy|forgiv|compassion|rahman|merciful)\b/i, theme: 'mercy' },
  { re: /\b(hell|fire|punish|doom|wrath|torment|thunder)\b/i, theme: 'judgment' },
  { re: /\b(garden|paradise|rivers|fruit|bliss)\b/i, theme: 'paradise' },
  { re: /\b(sea|ocean|water|rain|flood|ship|fish)\b/i, theme: 'water' },
  { re: /\b(night|star|moon|dark)\b/i, theme: 'night' },
  { re: /\b(sun|light|day|dawn|morning)\b/i, theme: 'light' },
  { re: /\b(earth|heaven|sky|create|creation|mountain)\b/i, theme: 'creation' },
  { re: /\b(travel|journey|path|road|migrate)\b/i, theme: 'journey' },
  { re: /\b(tree|bird|cattle|plant|crop)\b/i, theme: 'nature' },
  { re: /\b(city|people|nation|town)\b/i, theme: 'city' },
]

export function resolveTheme(
  surah: number,
  englishText?: string,
): ThemeId {
  if (englishText) {
    for (const rule of KEYWORD_THEMES) {
      if (rule.re.test(englishText)) return rule.theme
    }
  }
  return SURAH_THEMES[surah] ?? 'nature'
}

export function pickBackground(
  theme: ThemeId,
  surah: number,
  ayah: number,
): BackgroundScene {
  const pool = BACKGROUNDS.filter((b) => b.theme === theme)
  const list = pool.length > 0 ? pool : BACKGROUNDS
  const idx = (surah * 17 + ayah * 3) % list.length
  return list[idx]!
}
