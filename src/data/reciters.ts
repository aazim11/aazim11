export type ReciterId = 'shuraim' | 'dossary'

export type AudioStrategy = 'surah-murattal' | 'ayah-everyayah'

export interface Reciter {
  id: ReciterId
  name: string
  shortName: string
  strategy: AudioStrategy
  /** qurancdn audio reciter id — used when strategy is surah-murattal */
  qdcReciterId?: number
  /** everyayah folder — used when strategy is ayah-everyayah */
  everyayahFolder?: string
  editionLabel: string
}

/**
 * Masters chosen by A/B against the user's Instagram samples:
 * - Al-Shuraim sample (2:285–286) matches quranicaudio murattal (env cos ≈ 0.91),
 *   NOT everyayah Saood_ash-Shuraym_128kbps ayah files (≈ 0.58).
 * - Al-Dossary sample (33:35) does not match any public murattal CDN take
 *   (best cos ≈ 0.16). Keep everyayah ayah MP3s for snappy nav + strong hall FX.
 */
export const RECITERS: Record<ReciterId, Reciter> = {
  shuraim: {
    id: 'shuraim',
    name: 'Sheikh Saud Al-Shuraim',
    shortName: 'Al-Shuraim',
    strategy: 'surah-murattal',
    qdcReciterId: 10,
    editionLabel: 'quranicaudio murattal',
  },
  dossary: {
    id: 'dossary',
    name: 'Sheikh Yasser Al-Dossary',
    shortName: 'Al-Dossary',
    strategy: 'ayah-everyayah',
    everyayahFolder: 'Yasser_Ad-Dussary_128kbps',
    editionLabel: 'everyayah 128kbps',
  },
}

export function everyayahAyahUrl(
  folder: string,
  surah: number,
  ayah: number,
): string {
  const file = `${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`
  return `https://everyayah.com/data/${folder}/${file}`
}

export function surahAudioUrl(audioUrlFromApi: string): string {
  return audioUrlFromApi.replace(/([^:]\/)\/+/g, '$1')
}
