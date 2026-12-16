import type { Chapter } from '../lib/quranApi'

interface Props {
  chapters: Chapter[]
  activeSurah: number
  open: boolean
  onClose: () => void
  onSelect: (surahId: number) => void
}

export function SurahList({
  chapters,
  activeSurah,
  open,
  onClose,
  onSelect,
}: Props) {
  return (
    <aside className={`surah-drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="surah-drawer__head">
        <h2>Surahs</h2>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close list">
          ✕
        </button>
      </div>
      <div className="surah-drawer__list" role="list">
        {chapters.map((c) => (
          <button
            key={c.id}
            type="button"
            role="listitem"
            className={`surah-row ${c.id === activeSurah ? 'is-active' : ''}`}
            onClick={() => {
              onSelect(c.id)
              onClose()
            }}
          >
            <span className="surah-row__num">{c.id}</span>
            <span className="surah-row__meta">
              <span className="surah-row__en">{c.nameSimple}</span>
              <span className="surah-row__sub">
                {c.translatedName} · {c.versesCount} ayahs
              </span>
            </span>
            <span className="surah-row__ar" dir="rtl" lang="ar">
              {c.nameArabic}
            </span>
          </button>
        ))}
      </div>
    </aside>
  )
}
