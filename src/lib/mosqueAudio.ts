/**
 * Subtle mosque-hall acoustic chain:
 * gentle low-shelf warmth + short synthetic hall reverb.
 * Applied consistently for both reciters. Does not over-process.
 *
 * Uses a module-singleton <audio> element so MediaElementSource
 * survives React StrictMode remounts (can only be created once per element).
 */
export class MosqueAudio {
  private ctx: AudioContext | null = null
  private source: MediaElementAudioSourceNode | null = null
  private wetGain: GainNode | null = null
  private dryGain: GainNode | null = null
  private master: GainNode | null = null
  private enabled = true
  readonly element: HTMLAudioElement

  constructor() {
    const el = document.createElement('audio')
    el.preload = 'auto'
    el.crossOrigin = 'anonymous'
    this.element = el
  }

  async ensureGraph(): Promise<void> {
    if (this.source) {
      if (this.ctx?.state === 'suspended') await this.ctx.resume()
      return
    }

    if (!this.ctx) this.ctx = new AudioContext()
    if (this.ctx.state === 'suspended') await this.ctx.resume()

    this.source = this.ctx.createMediaElementSource(this.element)

    const lowShelf = this.ctx.createBiquadFilter()
    lowShelf.type = 'lowshelf'
    lowShelf.frequency.value = 140
    lowShelf.gain.value = 3.2

    const highCut = this.ctx.createBiquadFilter()
    highCut.type = 'highshelf'
    highCut.frequency.value = 6500
    highCut.gain.value = -1.5

    const dry = this.ctx.createGain()
    dry.gain.value = 0.82

    const wet = this.ctx.createGain()
    wet.gain.value = 0.28

    const convolver = this.ctx.createConvolver()
    convolver.buffer = this.createHallImpulse(this.ctx)

    const compressor = this.ctx.createDynamicsCompressor()
    compressor.threshold.value = -22
    compressor.knee.value = 18
    compressor.ratio.value = 2.2
    compressor.attack.value = 0.02
    compressor.release.value = 0.28

    const master = this.ctx.createGain()
    master.gain.value = 0.95

    this.source.connect(lowShelf)
    lowShelf.connect(highCut)

    highCut.connect(dry)
    dry.connect(compressor)

    highCut.connect(convolver)
    convolver.connect(wet)
    wet.connect(compressor)

    compressor.connect(master)
    master.connect(this.ctx.destination)

    this.dryGain = dry
    this.wetGain = wet
    this.master = master
    this.applyEnabled()
  }

  setEnabled(on: boolean): void {
    this.enabled = on
    this.applyEnabled()
  }

  private applyEnabled(): void {
    if (!this.dryGain || !this.wetGain || !this.master) return
    if (this.enabled) {
      this.dryGain.gain.value = 0.82
      this.wetGain.gain.value = 0.28
      this.master.gain.value = 0.95
    } else {
      this.dryGain.gain.value = 1
      this.wetGain.gain.value = 0
      this.master.gain.value = 1
    }
  }

  async resume(): Promise<void> {
    if (this.ctx?.state === 'suspended') {
      await this.ctx.resume()
    }
  }

  /** Short decaying noise impulse — soft hall, not a slap echo. */
  private createHallImpulse(ctx: AudioContext): AudioBuffer {
    const rate = ctx.sampleRate
    const duration = 1.35
    const length = Math.floor(rate * duration)
    const buffer = ctx.createBuffer(2, length, rate)

    for (let ch = 0; ch < 2; ch += 1) {
      const data = buffer.getChannelData(ch)
      for (let i = 0; i < length; i += 1) {
        const t = i / rate
        // Early energy + longer soft tail
        const early = Math.exp(-t * 4.2)
        const late = Math.exp(-t * 2.1)
        const noise = Math.random() * 2 - 1
        const stereo = ch === 0 ? 1 : 0.92
        data[i] = noise * (0.55 * early + 0.45 * late) * stereo * 0.55
      }
    }

    return buffer
  }
}

export const mosqueAudio = new MosqueAudio()
