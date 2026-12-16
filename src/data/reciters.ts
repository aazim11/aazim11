export type ReciterId = 'shuraim' | 'dossary'

export interface Reciter {
  id: ReciterId
  name: string
  shortName: string
  everyayahFolder: string
  bitrate: string
}

export const RECITERS: Record<ReciterId, Reciter> = {
  shuraim: {
    id: 'shuraim',
    name: 'Sheikh Saud Al-Shuraim',
    shortName: 'Al-Shuraim',
    everyayahFolder: 'Saood_ash-Shuraym_128kbps',
    bitrate: '128kbps',
  },
  dossary: {
    id: 'dossary',
    name: 'Sheikh Yasser Al-Dossary',
    shortName: 'Al-Dossary',
    everyayahFolder: 'Yasser_Ad-Dussary_128kbps',
    bitrate: '128kbps',
  },
}

export function ayahAudioUrl(
  reciterId: ReciterId,
  surah: number,
  ayah: number,
): string {
  const folder = RECITERS[reciterId].everyayahFolder
  const file = `${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`
  return `https://everyayah.com/data/${folder}/${file}`
}
