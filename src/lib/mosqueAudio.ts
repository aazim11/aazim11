/**
 * Mosque-hall acoustic chain tuned against Instagram sample extracts.
 * Graph + element live on globalThis so HMR/StrictMode cannot double-wire
 * MediaElementSourceNode.
 */
type GraphState = {
  element: HTMLAudioElement
  ctx: AudioContext
  wetGain: GainNode
  dryGain: GainNode
  master: GainNode
  lowShelf: BiquadFilterNode
  midBell: BiquadFilterNode
  highCut: BiquadFilterNode
}

const GLOBAL_KEY = '__tilawahMosqueAudio__'

type Store = {
  graph: GraphState | null
  enabled: boolean
  element: HTMLAudioElement
}

function store(): Store {
  const g = globalThis as typeof globalThis & { [GLOBAL_KEY]?: Store }
  if (!g[GLOBAL_KEY]) {
    const el = document.createElement('audio')
    el.preload = 'auto'
    el.crossOrigin = 'anonymous'
    g[GLOBAL_KEY] = { graph: null, enabled: true, element: el }
  }
  return g[GLOBAL_KEY]
}

function createHallImpulse(ctx: AudioContext): AudioBuffer {
  const rate = ctx.sampleRate
  const duration = 2.15
  const length = Math.floor(rate * duration)
  const buffer = ctx.createBuffer(2, length, rate)
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < length; i += 1) {
      const t = i / rate
      const early = Math.exp(-t * 3.4)
      const late = Math.exp(-t * 1.55)
      const soft =
        (Math.random() * 2 - 1) * 0.7 + (Math.random() * 2 - 1) * 0.3
      const stereo = ch === 0 ? 1 : 0.9
      data[i] = soft * (0.5 * early + 0.5 * late) * stereo * 0.62
    }
  }
  return buffer
}

export class MosqueAudio {
  get element(): HTMLAudioElement {
    return store().element
  }

  async ensureGraph(): Promise<void> {
    const s = store()
    if (s.graph) {
      if (s.graph.ctx.state === 'suspended') await s.graph.ctx.resume()
      this.applyEnabled()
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
    lowShelf.frequency.value = 120
    lowShelf.gain.value = 6.5

    const midBell = ctx.createBiquadFilter()
    midBell.type = 'peaking'
    midBell.frequency.value = 280
    midBell.Q.value = 1.1
    midBell.gain.value = 3.2

    const highCut = ctx.createBiquadFilter()
    highCut.type = 'highshelf'
    highCut.frequency.value = 6200
    highCut.gain.value = -2.8

    const dry = ctx.createGain()
    const wet = ctx.createGain()
    const convolver = ctx.createConvolver()
    convolver.buffer = createHallImpulse(ctx)

    const compressor = ctx.createDynamicsCompressor()
    compressor.threshold.value = -18
    compressor.knee.value = 16
    compressor.ratio.value = 2.8
    compressor.attack.value = 0.018
    compressor.release.value = 0.26

    const master = ctx.createGain()

    source.connect(lowShelf)
    lowShelf.connect(midBell)
    midBell.connect(highCut)
    highCut.connect(dry)
    dry.connect(compressor)
    highCut.connect(convolver)
    convolver.connect(wet)
    wet.connect(compressor)
    compressor.connect(master)
    master.connect(ctx.destination)

    s.graph = {
      element: s.element,
      ctx,
      wetGain: wet,
      dryGain: dry,
      master,
      lowShelf,
      midBell,
      highCut,
    }
    this.applyEnabled()
  }

  setEnabled(on: boolean): void {
    store().enabled = on
    this.applyEnabled()
  }

  private applyEnabled(): void {
    const s = store()
    const g = s.graph
    if (!g) return
    if (s.enabled) {
      g.lowShelf.gain.value = 6.5
      g.midBell.gain.value = 3.2
      g.highCut.gain.value = -2.8
      g.dryGain.gain.value = 0.72
      g.wetGain.gain.value = 0.48
      g.master.gain.value = 0.92
    } else {
      g.lowShelf.gain.value = 0
      g.midBell.gain.value = 0
      g.highCut.gain.value = 0
      g.dryGain.gain.value = 1
      g.wetGain.gain.value = 0
      g.master.gain.value = 1
    }
  }

  async resume(): Promise<void> {
    const g = store().graph
    if (g?.ctx.state === 'suspended') await g.ctx.resume()
  }
}

export const mosqueAudio = new MosqueAudio()
