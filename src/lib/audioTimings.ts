import type { ReciterId } from '../data/reciters'
import { RECITERS, surahAudioUrl } from '../data/reciters'

export interface VerseTiming {
  ayah: number
  startSec: number
  endSec: number
}

export interface SurahAudioPlan {
  url: string
  timings: VerseTiming[]
}

const cache = new Map<string, SurahAudioPlan>()

export async function fetchSurahAudioPlan(
  reciterId: ReciterId,
  surah: number,
): Promise<SurahAudioPlan> {
  const key = `${reciterId}:${surah}`
  const hit = cache.get(key)
  if (hit) return hit

  const qdcId = RECITERS[reciterId].qdcReciterId
  if (qdcId == null) {
    throw new Error(`Reciter ${reciterId} has no qurancdn murattal id`)
  }

  const res = await fetch(
    `https://api.qurancdn.com/api/qdc/audio/reciters/${qdcId}/audio_files?chapter=${surah}&segments=true`,
  )
  if (!res.ok) throw new Error(`Audio plan failed for surah ${surah}`)
  const data = (await res.json()) as {
    audio_files: Array<{
      audio_url: string
      verse_timings: Array<{
        verse_key: string
        timestamp_from: number
        timestamp_to: number
      }>
    }>
  }
  const file = data.audio_files[0]
  if (!file) throw new Error(`No audio file for surah ${surah}`)

  const plan: SurahAudioPlan = {
    url: surahAudioUrl(file.audio_url),
    timings: file.verse_timings.map((vt) => {
      const ayah = Number(vt.verse_key.split(':')[1])
      return {
        ayah,
        startSec: vt.timestamp_from / 1000,
        endSec: vt.timestamp_to / 1000,
      }
    }),
  }
  cache.set(key, plan)
  return plan
}

export function timingForAyah(
  plan: SurahAudioPlan,
  ayah: number,
): VerseTiming | undefined {
  return plan.timings.find((t) => t.ayah === ayah)
}
