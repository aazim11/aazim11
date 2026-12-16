import { useCallback, useEffect, useRef, useState } from 'react'
import { BackgroundScene } from './components/BackgroundScene'
import { SurahList } from './components/SurahList'
import {
  RECITERS,
  everyayahAyahUrl,
  type ReciterId,
} from './data/reciters'
import {
  fetchSurahAudioPlan,
  timingForAyah,
  type SurahAudioPlan,
} from './lib/audioTimings'
import { mosqueAudio } from './lib/mosqueAudio'
import {
  fetchChapters,
  fetchVerses,
  type Chapter,
  type Verse,
} from './lib/quranApi'
import {
  loadPlaybackState,
  savePlaybackState,
  type TextVisibility,
  type ViewMode,
} from './lib/storage'

export default function App() {
  const saved = loadPlaybackState()
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [verses, setVerses] = useState<Verse[]>([])
  const [surah, setSurah] = useState(saved.surah)
  const [ayah, setAyah] = useState(saved.ayah)
  const [reciter, setReciter] = useState<ReciterId>(saved.reciter)
  const [mode, setMode] = useState<ViewMode>(saved.mode)
  const [text, setText] = useState<TextVisibility>(saved.text)
  const [mosqueAmbience, setMosqueAmbience] = useState(
    saved.mosqueAmbience !== false,
  )
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [listOpen, setListOpen] = useState(false)
  const [audioReady, setAudioReady] = useState(false)

  const playIntent = useRef(false)
  const goNextRef = useRef<() => void>(() => {})
  const planRef = useRef<SurahAudioPlan | null>(null)
  const ayahEndRef = useRef<number | null>(null)
  const usingSurahRef = useRef(false)

  const chapter = chapters.find((c) => c.id === surah)
  const verse = verses.find((v) => v.verseNumber === ayah)

  useEffect(() => {
    savePlaybackState({
      surah,
      ayah,
      reciter,
      mode,
      text,
      mosqueAmbience,
    })
  }, [surah, ayah, reciter, mode, text, mosqueAmbience])

  useEffect(() => {
    let cancelled = false
    fetchChapters()
      .then((c) => {
        if (!cancelled) setChapters(c)
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : 'Could not load surahs')
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fetchVerses(surah)
      .then((v) => {
        if (cancelled) return
        setVerses(v)
        setAyah((a) => Math.min(a, v.length || 1))
        setLoading(false)
      })
      .catch((e: unknown) => {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Could not load ayahs')
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [surah])

  useEffect(() => {
    mosqueAudio.setEnabled(mosqueAmbience)
  }, [mosqueAmbience])

  const wireAudioEvents = useCallback(() => {
    const audio = mosqueAudio.element
    const onCanPlay = () => setAudioReady(true)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    const onEnded = () => {
      if (!usingSurahRef.current) goNextRef.current()
    }
    const onTimeUpdate = () => {
      if (!usingSurahRef.current) return
      const end = ayahEndRef.current
      if (end == null || !playIntent.current) return
      if (audio.currentTime >= end - 0.05) {
        ayahEndRef.current = null
        goNextRef.current()
      }
    }
    audio.addEventListener('canplay', onCanPlay)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    audio.addEventListener('ended', onEnded)
    audio.addEventListener('timeupdate', onTimeUpdate)
    return () => {
      audio.removeEventListener('canplay', onCanPlay)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      audio.removeEventListener('ended', onEnded)
      audio.removeEventListener('timeupdate', onTimeUpdate)
    }
  }, [])

  useEffect(() => wireAudioEvents(), [wireAudioEvents])

  const loadAndMaybePlay = useCallback(async () => {
    if (!verse) return
    setAudioReady(false)
    const meta = RECITERS[reciter]

    try {
      await mosqueAudio.ensureGraph()
      const audio = mosqueAudio.element
      // Re-bind events in case ensureGraph swapped the element
      // (listeners from effect still on old node — attach essentials here too)
      usingSurahRef.current = meta.strategy === 'surah-murattal'

      if (meta.strategy === 'surah-murattal') {
        const plan = await fetchSurahAudioPlan(reciter, surah)
        planRef.current = plan
        const timing = timingForAyah(plan, ayah)
        if (!timing) throw new Error(`No timing for ${surah}:${ayah}`)
        ayahEndRef.current = timing.endSec

        if (audio.src !== plan.url) {
          audio.src = plan.url
          audio.load()
          await waitCanPlay(audio)
        }
        await seekWhenReady(audio, timing.startSec)
      } else {
        ayahEndRef.current = null
        planRef.current = null
        const folder = meta.everyayahFolder
        if (!folder) throw new Error('Missing everyayah folder')
        const url = everyayahAyahUrl(folder, surah, ayah)
        if (audio.src !== url) {
          audio.src = url
          audio.load()
          await waitCanPlay(audio)
        }
      }

      setAudioReady(true)
      await mosqueAudio.resume()
      if (playIntent.current) {
        await audio.play()
        setPlaying(true)
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Audio error')
      setPlaying(false)
    }
  }, [reciter, surah, ayah, verse])

  useEffect(() => {
    void loadAndMaybePlay()
  }, [loadAndMaybePlay])

  const goNext = useCallback(() => {
    if (!chapter) return
    if (ayah < chapter.versesCount) {
      setAyah((a) => a + 1)
      return
    }
    if (surah < 114) {
      setSurah((s) => s + 1)
      setAyah(1)
    } else {
      playIntent.current = false
      setPlaying(false)
      mosqueAudio.element.pause()
    }
  }, [ayah, chapter, surah])

  useEffect(() => {
    goNextRef.current = goNext
  }, [goNext])

  const goPrev = useCallback(() => {
    if (ayah > 1) {
      setAyah((a) => a - 1)
      return
    }
    if (surah > 1) {
      const prev = chapters.find((c) => c.id === surah - 1)
      setSurah((s) => s - 1)
      setAyah(prev?.versesCount ?? 1)
    }
  }, [ayah, chapters, surah])

  const togglePlay = async () => {
    await mosqueAudio.ensureGraph()
    await mosqueAudio.resume()
    const audio = mosqueAudio.element
    if (playing) {
      audio.pause()
      playIntent.current = false
      setPlaying(false)
    } else {
      playIntent.current = true
      try {
        if (!audio.src) await loadAndMaybePlay()
        else await audio.play()
        setPlaying(true)
      } catch {
        setPlaying(false)
      }
    }
  }

  const selectSurah = (id: number) => {
    setSurah(id)
    setAyah(1)
  }

  const toggleText = (key: keyof TextVisibility) => {
    setText((t) => {
      const next = { ...t, [key]: !t[key] }
      if (!next.arabic && !next.english && !next.urdu) return t
      return next
    })
  }

  return (
    <div className={`app mode-${mode}`}>
      <BackgroundScene
        surah={surah}
        ayah={ayah}
        englishText={verse?.english}
        mode={mode}
      />

      <header className="topbar">
        <button
          type="button"
          className="ghost-btn"
          onClick={() => setListOpen(true)}
        >
          Surahs
        </button>
        <div className="brand">
          <span className="brand__mark" aria-hidden />
          <span className="brand__name">Tilawah</span>
        </div>
        <div className="mode-toggle" role="group" aria-label="Display mode">
          <button
            type="button"
            className={mode === 'audio' ? 'is-on' : ''}
            onClick={() => setMode('audio')}
          >
            Audio
          </button>
          <button
            type="button"
            className={mode === 'video' ? 'is-on' : ''}
            onClick={() => setMode('video')}
          >
            Video
          </button>
        </div>
      </header>

      <main className="stage">
        <p className="eyebrow">
          {chapter
            ? `${chapter.id}. ${chapter.nameSimple} · ${chapter.nameArabic}`
            : 'Loading…'}
        </p>
        <h1 className="hero-brand">Tilawah</h1>
        <p className="lede">
          Full Quran with {RECITERS[reciter].shortName} — Arabic, English &amp;
          Urdu, ayah by ayah.
        </p>

        <div className="ayah-panel">
          {loading && <p className="status">Loading ayahs…</p>}
          {error && <p className="status status--error">{error}</p>}
          {!loading && verse && (
            <>
              <p className="ayah-ref">{verse.verseKey}</p>
              {text.arabic && (
                <p className="ayah-ar" dir="rtl" lang="ar">
                  {verse.arabic}
                </p>
              )}
              {text.english && (
                <p className="ayah-en" lang="en">
                  {verse.english}
                </p>
              )}
              {text.urdu && (
                <p className="ayah-ur" dir="rtl" lang="ur">
                  {verse.urdu}
                </p>
              )}
            </>
          )}
        </div>
      </main>

      <section className="controls" aria-label="Playback controls">
        <div className="control-row control-row--settings">
          <label className="select-wrap">
            <span>Reciter</span>
            <select
              value={reciter}
              onChange={(e) => setReciter(e.target.value as ReciterId)}
            >
              <option value="shuraim">{RECITERS.shuraim.name}</option>
              <option value="dossary">{RECITERS.dossary.name}</option>
            </select>
          </label>

          <div className="chip-group" role="group" aria-label="Text languages">
            {(
              [
                ['arabic', 'Arabic'],
                ['english', 'English'],
                ['urdu', 'Urdu'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`chip ${text[key] ? 'is-on' : ''}`}
                onClick={() => toggleText(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <label className="toggle">
            <input
              type="checkbox"
              checked={mosqueAmbience}
              onChange={(e) => setMosqueAmbience(e.target.checked)}
            />
            <span>Mosque ambience</span>
          </label>
        </div>

        <div className="control-row control-row--transport">
          <button type="button" className="transport" onClick={goPrev}>
            Prev
          </button>
          <button
            type="button"
            className="transport transport--play"
            onClick={() => void togglePlay()}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="transport" onClick={goNext}>
            Next
          </button>
        </div>

        <p className="hint">
          {audioReady ? 'Streaming' : 'Buffering'} ·{' '}
          {RECITERS[reciter].editionLabel}
          {mosqueAmbience ? ' · hall reverb on' : ''}
        </p>
      </section>

      <div
        className={`scrim ${listOpen ? 'is-open' : ''}`}
        onClick={() => setListOpen(false)}
        aria-hidden
      />
      <SurahList
        chapters={chapters}
        activeSurah={surah}
        open={listOpen}
        onClose={() => setListOpen(false)}
        onSelect={selectSurah}
      />
    </div>
  )
}

function waitCanPlay(audio: HTMLAudioElement): Promise<void> {
  if (audio.readyState >= 3) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const ok = () => {
      cleanup()
      resolve()
    }
    const bad = () => {
      cleanup()
      reject(new Error('Audio failed to load'))
    }
    const cleanup = () => {
      audio.removeEventListener('canplay', ok)
      audio.removeEventListener('error', bad)
    }
    audio.addEventListener('canplay', ok, { once: true })
    audio.addEventListener('error', bad, { once: true })
  })
}

async function seekWhenReady(audio: HTMLAudioElement, t: number): Promise<void> {
  if (audio.readyState < 1) {
    await new Promise<void>((resolve) => {
      audio.addEventListener('loadedmetadata', () => resolve(), { once: true })
    })
  }
  try {
    audio.currentTime = t
  } catch {
    await new Promise<void>((resolve) => {
      const onSeek = () => {
        audio.removeEventListener('loadeddata', onSeek)
        try {
          audio.currentTime = t
        } catch {
          /* ignore */
        }
        resolve()
      }
      audio.addEventListener('loadeddata', onSeek, { once: true })
    })
  }
  // Wait briefly for seek to land (Range request)
  await new Promise<void>((resolve) => {
    if (Math.abs(audio.currentTime - t) < 1) {
      resolve()
      return
    }
    const onSeeked = () => {
      audio.removeEventListener('seeked', onSeeked)
      resolve()
    }
    audio.addEventListener('seeked', onSeeked, { once: true })
    window.setTimeout(resolve, 1500)
  })
}
