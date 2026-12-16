import type { ReciterId } from '../data/reciters'

/**
 * Per-reciter mosque chain calibrated against user Instagram sample extracts.
 *
 * Al-Shuraim: quranicaudio murattal already matches the take (F0≈180Hz, env≈0.91);
 *   light warmth + calibrated hall IR + gentle compression (avoid crushing crest).
 * Al-Dossary: public murattal is a different take; aggressive style EQ/IR/compression
 *   pulls spectral distance ~14.4 → ~1.8 vs the sample aesthetic.
 */
export type AmbienceProfile = {
  irUrl: string
  lowShelfHz: number
  lowShelfGain: number
  midHz: number
  midGain: number
  midQ: number
  /** Extra peaking cut/boost used heavily for Dossary body control */
  bodyHz: number
  bodyGain: number
  bodyQ: number
  highShelfHz: number
  highShelfGain: number
  dry: number
  wet: number
  compThreshold: number
  compRatio: number
  master: number
  /** Decorrelate wet L/R for Instagram-like stereo hall (Shuraim sample side/mid≈0.46) */
  stereoWidth: number
}

export const PROFILES: Record<ReciterId, AmbienceProfile> = {
  shuraim: {
    irUrl: '/ir/shuraim-hall.wav',
    lowShelfHz: 130,
    lowShelfGain: 1.2,
    midHz: 280,
    midGain: 0.8,
    midQ: 1.0,
    bodyHz: 420,
    bodyGain: 0.4,
    bodyQ: 1.1,
    highShelfHz: 5800,
    highShelfGain: -2.2,
    dry: 0.78,
    wet: 0.3,
    compThreshold: -14,
    compRatio: 2.0,
    master: 0.94,
    stereoWidth: 0.42,
  },
  dossary: {
    irUrl: '/ir/dossary-hall.wav',
    lowShelfHz: 110,
    lowShelfGain: 2.8,
    midHz: 240,
    midGain: -2.2,
    midQ: 1.0,
    bodyHz: 480,
    bodyGain: -2.5,
    bodyQ: 0.9,
    highShelfHz: 3200,
    highShelfGain: -4.0,
    dry: 0.5,
    wet: 0.55,
    compThreshold: -22,
    compRatio: 4.0,
    master: 0.9,
    stereoWidth: 0.12,
  },
}

type GraphState = {
  element: HTMLAudioElement
  ctx: AudioContext
  source: MediaElementAudioSourceNode
  lowShelf: BiquadFilterNode
  midBell: BiquadFilterNode
  bodyBell: BiquadFilterNode
  highCut: BiquadFilterNode
  dryGain: GainNode
  wetGain: GainNode
  convolver: ConvolverNode
  compressor: DynamicsCompressorNode
  master: GainNode
  wetL: GainNode
  wetR: GainNode
  delayR: DelayNode
  loadedIrUrl: string | null
}

const GLOBAL_KEY = '__tilawahMosqueAudioV2__'

type Store = {
  graph: GraphState | null
  enabled: boolean
  element: HTMLAudioElement
  profile: ReciterId
}

function store(): Store {
  const g = globalThis as typeof globalThis & { [GLOBAL_KEY]?: Store }
  if (!g[GLOBAL_KEY]) {
    const el = document.createElement('audio')
    el.preload = 'auto'
    el.crossOrigin = 'anonymous'
    g[GLOBAL_KEY] = {
      graph: null,
      enabled: true,
      element: el,
      profile: 'shuraim',
    }
  }
  return g[GLOBAL_KEY]
}

async function decodeIr(ctx: AudioContext, url: string): Promise<AudioBuffer> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`IR fetch failed: ${url}`)
  const raw = await res.arrayBuffer()
  const mono = await ctx.decodeAudioData(raw.slice(0))
  // Build stereo IR: R is slightly delayed + polarity-softened for width
  const stereo = ctx.createBuffer(2, mono.length, mono.sampleRate)
  const src = mono.getChannelData(0)
  const L = stereo.getChannelData(0)
  const R = stereo.getChannelData(1)
  const delay = Math.min(320, Math.floor(mono.sampleRate * 0.012))
  for (let i = 0; i < mono.length; i += 1) {
    L[i] = src[i]!
    R[i] = i >= delay ? src[i - delay]! * 0.92 : 0
  }
  return stereo
}

export class MosqueAudio {
  get element(): HTMLAudioElement {
    return store().element
  }

  async ensureGraph(): Promise<void> {
    const s = store()
    if (s.graph) {
      if (s.graph.ctx.state === 'suspended') await s.graph.ctx.resume()
      return
    }

    const ctx = new AudioContext()
    if (ctx.state === 'suspended') await ctx.resume()

    let source: MediaElementAudioSourceNode
    try {
      source = ctx.createMediaElementSource(s.element)
    } catch {
      const fresh = document.createElement('audio')
      fresh.preload = 'auto'
      fresh.crossOrigin = 'anonymous'
      if (s.element.src) fresh.src = s.element.src
      s.element = fresh
      source = ctx.createMediaElementSource(fresh)
    }

    const lowShelf = ctx.createBiquadFilter()
    lowShelf.type = 'lowshelf'
    const midBell = ctx.createBiquadFilter()
    midBell.type = 'peaking'
    const bodyBell = ctx.createBiquadFilter()
    bodyBell.type = 'peaking'
    const highCut = ctx.createBiquadFilter()
    highCut.type = 'highshelf'

    const dryGain = ctx.createGain()
    const wetGain = ctx.createGain()
    const convolver = ctx.createConvolver()

    const delayR = ctx.createDelay(0.05)
    delayR.delayTime.value = 0.011
    const wetL = ctx.createGain()
    const wetR = ctx.createGain()

    const compressor = ctx.createDynamicsCompressor()
    compressor.knee.value = 14
    compressor.attack.value = 0.015
    compressor.release.value = 0.24

    const master = ctx.createGain()
    const sum = ctx.createGain()
    sum.gain.value = 1

    source.connect(lowShelf)
    lowShelf.connect(midBell)
    midBell.connect(bodyBell)
    bodyBell.connect(highCut)

    highCut.connect(dryGain)
    dryGain.connect(sum)

    highCut.connect(convolver)
    convolver.connect(wetGain)
    // Width: wet + delayed wet re-sum (Instagram Shuraim clip is stereo-wide)
    wetGain.connect(wetL)
    wetGain.connect(delayR)
    delayR.connect(wetR)
    wetL.connect(sum)
    wetR.connect(sum)

    sum.connect(compressor)
    compressor.connect(master)
    master.connect(ctx.destination)

    s.graph = {
      element: s.element,
      ctx,
      source,
      lowShelf,
      midBell,
      bodyBell,
      highCut,
      dryGain,
      wetGain,
      convolver,
      compressor,
      master,
      wetL,
      wetR,
      delayR,
      loadedIrUrl: null,
    }

    await this.applyProfile(s.profile)
  }

  async setProfile(id: ReciterId): Promise<void> {
    store().profile = id
    if (store().graph) await this.applyProfile(id)
  }

  private async applyProfile(id: ReciterId): Promise<void> {
    const s = store()
    const g = s.graph
    if (!g) return
    const p = PROFILES[id]

    if (g.loadedIrUrl !== p.irUrl) {
      try {
        g.convolver.buffer = await decodeIr(g.ctx, p.irUrl)
        g.loadedIrUrl = p.irUrl
      } catch {
        // Fall back to synthetic IR if fetch fails
        g.convolver.buffer = syntheticHall(g.ctx)
        g.loadedIrUrl = 'synthetic'
      }
    }

    g.lowShelf.frequency.value = p.lowShelfHz
    g.lowShelf.gain.value = s.enabled ? p.lowShelfGain : 0
    g.midBell.frequency.value = p.midHz
    g.midBell.Q.value = p.midQ
    g.midBell.gain.value = s.enabled ? p.midGain : 0
    g.bodyBell.frequency.value = p.bodyHz
    g.bodyBell.Q.value = p.bodyQ
    g.bodyBell.gain.value = s.enabled ? p.bodyGain : 0
    g.highCut.frequency.value = p.highShelfHz
    g.highCut.gain.value = s.enabled ? p.highShelfGain : 0

    g.dryGain.gain.value = s.enabled ? p.dry : 1
    g.wetGain.gain.value = s.enabled ? p.wet : 0
    // Width via L/R wet imbalance + delay already in graph
    const w = s.enabled ? p.stereoWidth : 0
    g.wetL.gain.value = 0.5 + w * 0.25
    g.wetR.gain.value = 0.5 + w * 0.15
    g.delayR.delayTime.value = 0.008 + w * 0.01

    g.compressor.threshold.value = s.enabled ? p.compThreshold : -50
    g.compressor.ratio.value = s.enabled ? p.compRatio : 1
    g.master.gain.value = s.enabled ? p.master : 1
  }

  setEnabled(on: boolean): void {
    store().enabled = on
    void this.applyProfile(store().profile)
  }

  async resume(): Promise<void> {
    const g = store().graph
    if (g?.ctx.state === 'suspended') await g.ctx.resume()
  }
}

function syntheticHall(ctx: AudioContext): AudioBuffer {
  const rate = ctx.sampleRate
  const length = Math.floor(rate * 1.8)
  const buffer = ctx.createBuffer(2, length, rate)
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < length; i += 1) {
      const t = i / rate
      const soft =
        (Math.random() * 2 - 1) * 0.7 + (Math.random() * 2 - 1) * 0.3
      data[i] =
        soft *
        (0.5 * Math.exp(-t * 3.2) + 0.5 * Math.exp(-t * 1.5)) *
        (ch === 0 ? 1 : 0.9) *
        0.55
    }
  }
  return buffer
}

export const mosqueAudio = new MosqueAudio()
