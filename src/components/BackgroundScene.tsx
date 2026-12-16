import { useMemo } from 'react'
import { pickBackground, resolveTheme } from '../data/backgrounds'

interface Props {
  surah: number
  ayah: number
  englishText?: string
  mode: 'audio' | 'video'
}

export function BackgroundScene({ surah, ayah, englishText, mode }: Props) {
  const scene = useMemo(() => {
    const theme = resolveTheme(surah, englishText)
    return pickBackground(theme, surah, ayah)
  }, [surah, ayah, englishText])

  if (mode === 'audio') {
    return (
      <div className="scene scene--audio" aria-hidden>
        <div className="scene__wash" />
        <div className="scene__pattern" />
      </div>
    )
  }

  return (
    <div className="scene scene--video" aria-hidden>
      <img
        key={scene.id}
        className="scene__image"
        src={scene.image}
        alt=""
        decoding="async"
      />
      <div className="scene__veil" />
      <div className="scene__vignette" />
    </div>
  )
}
