export type SessionOptions = {
  mode: 'auto' | 'manual'
  seconds: 3 | 5 | 10
  remaining: number
  take: () => Promise<Blob>
  onShot: (photo: Blob) => void
  onTick: (n: number) => void
  onError: (e: unknown) => void
  onPause?: () => void
}

type Phase = 'ready' | 'counting' | 'taking' | 'paused' | 'done'

export function createSession(options: SessionOptions) {
  let remaining = options.remaining
  let phase: Phase = remaining > 0 ? 'ready' : 'done'
  let turn = 0
  let timer: number | undefined

  function stop(next: Phase) {
    turn++
    phase = next
    window.clearTimeout(timer)
    document.removeEventListener('visibilitychange', checkVisibility)
  }

  function pause() {
    if (phase !== 'counting' && phase !== 'taking') return
    stop('paused')
    options.onPause?.()
  }

  function checkVisibility() {
    if (document.hidden) pause()
  }

  async function shoot(token: number) {
    phase = 'taking'
    try {
      const photo = await options.take()
      // Layar bisa ditutup, dijeda atau dimulai ulang saat JPEG sedang dibuat.
      if (token !== turn) return
      if (document.hidden) return pause()
      if (!(photo instanceof Blob) || !photo.size) throw new Error('Foto kosong.')
      remaining--
      options.onShot(photo)
    } catch (error) {
      if (token !== turn) return
      pause()
      options.onError(error)
      return
    }
    if (token !== turn) return
    if (remaining === 0) stop('done')
    else if (options.mode === 'manual') stop('ready')
    else tick(token, options.seconds)
  }

  function tick(token: number, n: number) {
    if (token !== turn) return
    if (document.hidden) return pause()
    if (!n) return void shoot(token)
    phase = 'counting'
    timer = window.setTimeout(() => tick(token, n - 1), 1000)
    options.onTick(n)
  }

  function start() {
    if (document.hidden || (phase !== 'ready' && phase !== 'paused')) return
    document.addEventListener('visibilitychange', checkVisibility)
    tick(++turn, options.seconds)
  }

  return { start, pause, dispose: () => stop('done') }
}
