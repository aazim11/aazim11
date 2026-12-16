import type { ReciterId } from '../data/reciters'

export type ViewMode = 'audio' | 'video'

export interface TextVisibility {
  arabic: boolean
  english: boolean
  urdu: boolean
}

export interface PlaybackState {
  surah: number
  ayah: number
  reciter: ReciterId
  mode: ViewMode
  text: TextVisibility
  mosqueAmbience: boolean
}

const KEY = 'tilawah.playback.v1'

export const DEFAULT_STATE: PlaybackState = {
  surah: 1,
  ayah: 1,
  reciter: 'shuraim',
  mode: 'video',
  text: { arabic: true, english: true, urdu: true },
  mosqueAmbience: true,
}

export function loadPlaybackState(): PlaybackState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT_STATE, text: { ...DEFAULT_STATE.text } }
    const parsed = JSON.parse(raw) as Partial<PlaybackState>
    return {
      ...DEFAULT_STATE,
      ...parsed,
      text: { ...DEFAULT_STATE.text, ...(parsed.text ?? {}) },
    }
  } catch {
    return { ...DEFAULT_STATE, text: { ...DEFAULT_STATE.text } }
  }
}

export function savePlaybackState(state: PlaybackState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}
