export interface Chapter {
  id: number
  nameSimple: string
  nameArabic: string
  versesCount: number
  revelationPlace: string
  translatedName: string
}

export interface Verse {
  verseNumber: number
  verseKey: string
  arabic: string
  english: string
  urdu: string
}

const CHAPTERS_CACHE_KEY = 'tilawah.chapters.v1'
const VERSE_CACHE_PREFIX = 'tilawah.verses.v1.'

function stripHtml(html: string): string {
  return html
    .replace(/<sup[^>]*>.*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export async function fetchChapters(): Promise<Chapter[]> {
  try {
    const cached = localStorage.getItem(CHAPTERS_CACHE_KEY)
    if (cached) return JSON.parse(cached) as Chapter[]
  } catch {
    /* ignore */
  }

  const res = await fetch('https://api.quran.com/api/v4/chapters?language=en')
  if (!res.ok) throw new Error('Failed to load surah list')
  const data = (await res.json()) as {
    chapters: Array<{
      id: number
      name_simple: string
      name_arabic: string
      verses_count: number
      revelation_place: string
      translated_name: { name: string }
    }>
  }

  const chapters: Chapter[] = data.chapters.map((c) => ({
    id: c.id,
    nameSimple: c.name_simple,
    nameArabic: c.name_arabic,
    versesCount: c.verses_count,
    revelationPlace: c.revelation_place,
    translatedName: c.translated_name.name,
  }))

  try {
    localStorage.setItem(CHAPTERS_CACHE_KEY, JSON.stringify(chapters))
  } catch {
    /* ignore quota */
  }

  return chapters
}

export async function fetchVerses(chapterId: number): Promise<Verse[]> {
  const cacheKey = `${VERSE_CACHE_PREFIX}${chapterId}`
  try {
    const cached = localStorage.getItem(cacheKey)
    if (cached) return JSON.parse(cached) as Verse[]
  } catch {
    /* ignore */
  }

  const verses: Verse[] = []
  let page = 1
  let totalPages = 1

  while (page <= totalPages) {
    const url =
      `https://api.quran.com/api/v4/verses/by_chapter/${chapterId}` +
      `?language=en&translations=20,234&fields=text_uthmani&per_page=50&page=${page}`
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Failed to load ayahs for surah ${chapterId}`)
    const data = (await res.json()) as {
      verses: Array<{
        verse_number: number
        verse_key: string
        text_uthmani: string
        translations: Array<{ resource_id: number; text: string }>
      }>
      pagination: { total_pages: number }
    }

    totalPages = data.pagination.total_pages
    for (const v of data.verses) {
      const english =
        v.translations.find((t) => t.resource_id === 20)?.text ?? ''
      const urdu =
        v.translations.find((t) => t.resource_id === 234)?.text ?? ''
      verses.push({
        verseNumber: v.verse_number,
        verseKey: v.verse_key,
        arabic: v.text_uthmani,
        english: stripHtml(english),
        urdu: stripHtml(urdu),
      })
    }
    page += 1
  }

  try {
    localStorage.setItem(cacheKey, JSON.stringify(verses))
  } catch {
    /* ignore quota — long surahs may not fit */
  }

  return verses
}
