import wav from '../../docs/brand/klik.wav?url'

async function preload() {
  try {
    const response = await fetch(wav)
    if (response.ok) return await response.arrayBuffer()
  } catch {
    // Rana tetap bekerja jika berkas lokal tidak tersedia.
  }
}

export type Shutter = ReturnType<typeof createShutter>

export function createShutter() {
  const bytes = preload()
  let enabled = true
  let disposed = false
  let context: AudioContext | undefined
  let decoding: Promise<AudioBuffer> | undefined
  let buffer: AudioBuffer | undefined
  let source: AudioBufferSourceNode | undefined

  function disconnect() {
    if (!source) return
    source.onended = null
    source.disconnect()
    source = undefined
  }

  return {
    get enabled() { return enabled },
    setEnabled(on: boolean) {
      enabled = on
      if (!on) disconnect()
    },
    async unlock() {
      if (!enabled || disposed) return
      try {
        const audio = context ??= new AudioContext()
        if (audio.state !== 'running') await audio.resume()
        const data = await bytes
        if (!data || disposed) return
        decoding ??= audio.decodeAudioData(data)
        const decoded = await decoding
        if (!disposed) buffer = decoded
      } catch {
        // Browser dapat memblokir audio. Hitungan tidak perlu menunggu.
      }
    },
    play() {
      if (!enabled || !buffer || context?.state !== 'running') return
      disconnect()
      try {
        source = context.createBufferSource()
        source.buffer = buffer
        source.connect(context.destination)
        source.onended = disconnect
        source.start()
      } catch {
        disconnect()
      }
    },
    dispose() {
      disposed = true
      disconnect()
      void context?.close().catch(() => {})
      context = undefined
      decoding = undefined
      buffer = undefined
    },
  }
}
