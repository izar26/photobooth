import { type CSSProperties, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  Camera,
  Check,
  Pause,
  Zap,
  ChevronDown,
  FlipHorizontal2,
  Images,
  RefreshCw,
  SwitchCamera,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { layout, type Layout } from '../print/layout'
import { capture, openCamera, type CameraChoice } from './device'
import { createSession, type SessionOptions } from './session'
import type { Shutter } from './shutter'
import './studio.css'

const messages = {
  opening: ['Menunggu kamera', 'Izinkan akses kamera di browser untuk mulai berfoto.'],
  denied: [
    'Kamera belum diizinkan',
    'Buka setelan situs di browser, ubah izin kamera ke “Izinkan”, lalu coba lagi.',
  ],
  missing: [
    'Kamera belum tersedia',
    'Periksa sambungan kamera dan tutup aplikasi lain yang sedang memakainya.',
  ],
  disconnected: [
    'Kamera terputus',
    'Sambungkan kembali kameramu atau lanjutkan dengan foto dari galeri.',
  ],
}

type CameraStatus = keyof typeof messages | 'live'

function useCamera(pause: () => void, complete: boolean) {
  const video = useRef<HTMLVideoElement>(null)
  const [request, setRequest] = useState<{ choice: CameraChoice }>({ choice: 'user' })
  const [status, setStatus] = useState<CameraStatus>('opening')
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [direction, setDirection] = useState('user')
  const [mirror, setMirror] = useState(true)

  useEffect(() => {
    if (complete) return
    const controller = new AbortController()
    const { signal } = controller
    const { choice } = request
    const element = video.current!

    async function refreshDevices() {
      try {
        const list = await navigator.mediaDevices.enumerateDevices()
        if (!signal.aborted)
          setDevices(list.filter((device) => device.kind === 'videoinput' && device.deviceId))
      } catch {
        // Saat daftar perangkat dibatasi, gunakan pilihan depan/belakang.
        if (!signal.aborted) setDevices([])
      }
    }

    function disconnect() {
      pause()
      controller.abort()
      setStatus('disconnected')
    }

    async function connect() {
      if (signal.aborted) return
      try {
        const stream = await openCamera(element, choice, signal)
        if (signal.aborted) return
        const track = stream.getVideoTracks()[0]
        if (!track || track.readyState === 'ended') return disconnect()
        track.addEventListener('ended', disconnect, { signal })
        const settings = track.getSettings()
        const facing = settings.facingMode || (typeof choice === 'string' ? choice : 'user')
        setMirror(facing === 'user')
        setDeviceId(settings.deviceId || '')
        setDirection(facing === 'environment' ? 'environment' : 'user')
        setStatus('live')
        void refreshDevices()
        navigator.mediaDevices.addEventListener?.('devicechange', refreshDevices, { signal })
      } catch (error) {
        if (signal.aborted) return
        controller.abort()
        setStatus(
          error instanceof DOMException && error.name === 'NotAllowedError' ? 'denied' : 'missing',
        )
      }
    }

    // Hindari permintaan ganda saat StrictMode membersihkan efek pertama.
    queueMicrotask(connect)
    return () => controller.abort()
  }, [request, pause, complete])

  function switchCamera(choice: CameraChoice) {
    setStatus('opening')
    setRequest({ choice })
  }

  return { video, status, devices, deviceId, direction, switchCamera, mirror, setMirror }
}

function CameraNotice({ status }: { status: keyof typeof messages }) {
  const [title, text] = messages[status]
  return (
    <div className="camera-notice" role="status">
      <svg
        aria-hidden
        viewBox="0 0 140 96"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      >
        <g transform="rotate(-8 70 50)">
          <rect x="37" y="18" width="16" height="12" rx="4" fill="#ffacaa" />
          <rect x="25" y="25" width="88" height="58" rx="11" fill="#fffcf3" />
          <path d="M25 47h88v20H25z" fill="#cfabef" />
          <rect x="86" y="32" width="16" height="8" rx="2" fill="#ffda72" />
          <circle cx="65" cy="55" r="22" fill="#fcf3e6" />
          <circle cx="65" cy="55" r="15" fill="currentColor" />
          <path d="M57 53q1-5 6-6" stroke="#fff" />
        </g>
        <path d="M117 9q0 14 13 14-13 0-13 14 0-14-13-14 13 0 13-14Z" fill="#ffda72" />
        <path d="m15 40-9-5m16-5-6-9m10-2-2-8" />
      </svg>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  )
}

type StudioProps = {
  preview?: React.ReactNode
  finish?: () => void
  pose?: number
  poseCount?: number
  shotsLeft?: number
  target?: number
  id: Layout
  shutter?: Shutter
  count?: number
  retake?: number
  onShot?: (photo: Blob) => void
  busy?: boolean
  onFiles?: (files: File[]) => void
  onFile?: (file: File) => void
}

export function Studio({
  id,
  shutter,
  count,
  retake,
  onShot,
  onFile,
  onFiles,
  busy,
  preview,
  finish,
  pose,
  poseCount,
  shotsLeft,
  target,
}: StudioProps) {
  const { slots } = layout(id)
  const slot = slots[retake ?? target ?? 0]
  const [taken, setTaken] = useState(0)
  const filled = count ?? taken
  const remaining = retake === undefined ? (shotsLeft ?? slots.length - filled) : 1
  const complete = remaining <= 0 || (retake !== undefined && taken > 0)
  const session = useRef<ReturnType<typeof createSession> | null>(null)
  const pause = useCallback(() => session.current?.pause(), [])
  const { video, status, devices, deviceId, direction, switchCamera, mirror, setMirror } = useCamera(
    pause,
    complete,
  )
  const [filename, setFilename] = useState('')
  const [sound, setSound] = useState(shutter?.enabled ?? true)
  const [feedback, setFeedback] = useState<{ flash: boolean }>()
  const [expanded, setExpanded] = useState(true)
  const [flash, setFlash] = useState(false)
  const [mode, setMode] = useState<SessionOptions['mode']>('auto')
  const [seconds, setSeconds] = useState<SessionOptions['seconds']>(3)
  const [tick, setTick] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)
  const [failed, setFailed] = useState(false)
  const running = tick !== null
  const byDevice = devices.some((device) => device.deviceId === deviceId)

  useLayoutEffect(() => () => session.current?.dispose(), [])

  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(undefined), 1100)
    return () => window.clearTimeout(timer)
  }, [feedback])

  function start() {
    if (document.hidden || status !== 'live' || running || complete) return
    void shutter?.unlock()
    setPaused(false)
    setFailed(false)
    session.current?.dispose()
    session.current = createSession({
      mode,
      seconds,
      remaining,
      take: () => {
        setTick(0)
        return capture(video.current!, mirror)
      },
      onTick: setTick,
      onShot: (photo) => {
        shutter?.play()
        setTaken((n) => n + 1)
        setFeedback({ flash })
        setTick(null)
        onShot?.(photo)
      },
      onPause: () => {
        setTick(null)
        setPaused(true)
      },
      onError: () => setFailed(true),
    })
    session.current.start()
  }

  if (complete)
    return (
      <main className="layout-picker">
        <h1>{retake === undefined ? 'Semua pose lengkap!' : 'Foto ulang siap!'}</h1>
      </main>
    )

  return (
    <main className="camera-studio">
      <section className="camera-stage">
        <h1 aria-live="polite">
          {retake !== undefined
            ? 'Slot ' + (retake + 1) + ' dari ' + slots.length
            : 'Pose ' + (pose ?? filled + 1) + ' dari ' + (poseCount ?? slots.length)}
        </h1>
        <div className="viewfinder" style={{ '--ratio': slot.w / slot.h } as CSSProperties}>
          <video
            ref={video}
            aria-label="Pratinjau kamera"
            playsInline
            muted
            style={{ transform: mirror ? 'scaleX(-1)' : undefined }}
          />
          {status === 'live' && slot.mask && (
            <svg className="crop-guide" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden>
              <path d={'M0 0H1V1H0Z ' + slot.mask} fillRule="evenodd" fill="#21141bb5" />
              <path d={slot.mask} fill="none" stroke="white" strokeWidth=".006" />
            </svg>
          )}
          {status !== 'live' && <CameraNotice status={status} />}
          {running && (
            <span className="countdown" role="timer">
              {tick || <Camera aria-hidden />}
            </span>
          )}
          {feedback && status === 'live' && (
            <div key={taken} className={feedback.flash ? 'shot-indicator flash' : 'shot-indicator'}>
              <span role="status">
                <Check size={18} aria-hidden /> Foto diambil
              </span>
            </div>
          )}
        </div>
      </section>
      {preview}
      <div className="camera-tools">
        <div className="capture-actions">
          {status === 'live' && (
            <button
              disabled={busy}
              className="primary studio-start"
              onClick={(event) => {
                if (event.detail <= 1) running ? pause() : start()
              }}
              onKeyDown={(event) => {
                if (event.repeat && event.key === 'Enter') event.preventDefault()
              }}
            >
              {running ? <Pause aria-hidden /> : <Camera aria-hidden />}
              {running
                ? 'Jeda'
                : paused
                  ? 'Lanjut'
                  : retake !== undefined
                    ? 'Ulangi foto'
                    : 'Mulai foto'}
            </button>
          )}
          <label className={status === 'live' ? 'gallery-input' : 'gallery-input primary'}>
            <Images aria-hidden /> Pilih dari galeri
            <input
              multiple={retake === undefined}
              disabled={running || busy}
              type="file"
              accept="image/jpeg,image/png"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? [])
                const file = files[0]
                event.target.value = ''
                if (file) {
                  if (onFiles) onFiles(files)
                  else if (onFile) onFile(file)
                  else setFilename(file.name)
                }
              }}
            />
          </label>
          {status !== 'live' && status !== 'opening' && (
            <button className="camera-retry" onClick={() => switchCamera('user')}>
              <RefreshCw aria-hidden size={18} /> Coba lagi
            </button>
          )}
          {finish && (
            <button
              className="soft finish-shoot"
              disabled={busy || tick === 0}
              onClick={() => {
                pause()
                finish()
              }}
            >
              Selesai foto
            </button>
          )}
        </div>
        {status === 'live' && (
          <>
            {failed && <p role="alert">Foto gagal diambil. Periksa kamera lalu tekan Lanjut.</p>}
            <button
              className="show-settings"
              aria-expanded={expanded}
              aria-controls="camera-settings"
              onClick={() => setExpanded(!expanded)}
            >
              Pengaturan kamera <ChevronDown aria-hidden size={18} />
            </button>
            <fieldset id="camera-settings" className="camera-settings" disabled={running}>
              {retake === undefined && (
                <div className="camera-options" role="group" aria-label="Mode">
                  {(['auto', 'manual'] as const).map((value) => (
                    <button key={value} aria-pressed={mode === value} onClick={() => setMode(value)}>
                      {value === 'auto' ? 'Auto' : 'Manual'}{' '}
                      {mode === value && <Check size={16} aria-hidden />}
                    </button>
                  ))}
                </div>
              )}
              <div className="camera-options" role="group" aria-label="Hitung mundur">
                {([3, 5, 10] as const).map((value) => (
                  <button key={value} aria-pressed={seconds === value} onClick={() => setSeconds(value)}>
                    {value} dtk {seconds === value && <Check size={16} aria-hidden />}
                  </button>
                ))}
              </div>
              <div className="camera-options">
                <label>
                  <SwitchCamera aria-hidden />
                  <select
                    aria-label="Pilih kamera"
                    value={byDevice ? deviceId : direction}
                    onChange={(event) => {
                      const value = event.target.value
                      switchCamera(
                        value === 'user' || value === 'environment' ? value : { deviceId: value },
                      )
                    }}
                  >
                    {!byDevice && (
                      <>
                        <option value="user">Kamera depan</option>
                        <option value="environment">Kamera belakang</option>
                      </>
                    )}
                    {devices.map((device, i) => (
                      <option value={device.deviceId} key={device.deviceId}>
                        {device.label || 'Kamera ' + (i + 1)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={16} aria-hidden />
                </label>
              </div>
              <div className="camera-options">
                <button aria-pressed={mirror} onClick={() => setMirror(!mirror)}>
                  <FlipHorizontal2 aria-hidden /> Cermin {mirror && <Check aria-hidden size={16} />}
                </button>
                <button aria-pressed={flash} onClick={() => setFlash(!flash)}>
                  <Zap aria-hidden /> Kilatan {flash && <Check aria-hidden size={16} />}
                </button>
              </div>
              <div className="camera-options">
                <button
                  aria-pressed={sound}
                  onClick={() => {
                    shutter?.setEnabled(!sound)
                    setSound(!sound)
                  }}
                >
                  {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
                  Suara rana {sound && <Check aria-hidden size={16} />}
                </button>
              </div>
            </fieldset>
          </>
        )}
        {filename && <p>{filename}</p>}
      </div>
    </main>
  )
}
