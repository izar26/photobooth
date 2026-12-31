import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, FlipHorizontal2, Images, RefreshCw, SwitchCamera, Volume2, VolumeX } from 'lucide-react'
import { layout, type Layout } from '../print/layout'
import { openCamera, type CameraChoice } from './device'
import type { Shutter } from './shutter'
import './studio.css'

const messages = {
  opening: ['Menunggu kamera', 'Izinkan akses kamera di browser untuk mulai berfoto.'],
  denied: ['Kamera belum diizinkan', 'Buka setelan situs di browser, ubah izin kamera ke “Izinkan”, lalu coba lagi.'],
  missing: ['Kamera belum tersedia', 'Periksa sambungan kamera dan tutup aplikasi lain yang sedang memakainya.'],
  disconnected: ['Kamera terputus', 'Sambungkan kembali kameramu atau lanjutkan dengan foto dari galeri.'],
}

type CameraStatus = keyof typeof messages | 'live'

function useCamera() {
  const video = useRef<HTMLVideoElement>(null)
  const [request, setRequest] = useState<{ choice: CameraChoice }>({ choice: 'user' })
  const [status, setStatus] = useState<CameraStatus>('opening')
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [deviceId, setDeviceId] = useState('')
  const [direction, setDirection] = useState('user')
  const [mirror, setMirror] = useState(true)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const { choice } = request
    const element = video.current!

    async function refreshDevices() {
      try {
        const list = await navigator.mediaDevices.enumerateDevices()
        if (!signal.aborted) setDevices(list.filter(device => device.kind === 'videoinput' && device.deviceId))
      } catch {
        // Saat daftar perangkat dibatasi, gunakan pilihan depan/belakang.
        if (!signal.aborted) setDevices([])
      }
    }

    function disconnect() {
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
        setStatus(error instanceof DOMException && error.name === 'NotAllowedError' ? 'denied' : 'missing')
      }
    }

    // Hindari permintaan ganda saat StrictMode membersihkan efek pertama.
    queueMicrotask(connect)
    return () => controller.abort()
  }, [request])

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
      <svg aria-hidden viewBox="0 0 140 96" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round" fill="none">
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

type StudioProps = { id: Layout, shutter?: Shutter, onFile?: (file: File) => void }

export function Studio({ id, shutter, onFile }: StudioProps) {
  const { slots } = layout(id)
  const { video, status, devices, deviceId, direction, switchCamera, mirror, setMirror } = useCamera()
  const [filename, setFilename] = useState('')
  const [sound, setSound] = useState(shutter?.enabled ?? true)
  const byDevice = devices.some(device => device.deviceId === deviceId)
  return (
    <main className="camera-studio">
      <section className="camera-stage">
        <h1>Pose 1 dari {slots.length}</h1>
        <div className="viewfinder" style={{ aspectRatio: slots[0].w / slots[0].h }}>
          <video ref={video} aria-label="Pratinjau kamera" playsInline muted
            style={{ transform: mirror ? 'scaleX(-1)' : undefined }} />
          {status !== 'live' && <CameraNotice status={status} />}
        </div>
      </section>
      <div className="camera-tools">
        {status === 'live' ? (
          <div className="camera-options flex-wrap">
            <label>
              <SwitchCamera aria-hidden />
              <select aria-label="Pilih kamera" value={byDevice ? deviceId : direction}
                onChange={event => {
                  const value = event.target.value
                  switchCamera(value === 'user' || value === 'environment' ? value : { deviceId: value })
                }}>
                {!byDevice && <>
                  <option value="user">Kamera depan</option>
                  <option value="environment">Kamera belakang</option>
                </>}
                {devices.map((device, i) => (
                  <option value={device.deviceId} key={device.deviceId}>{device.label || 'Kamera ' + (i + 1)}</option>
                ))}
              </select>
              <ChevronDown size={16} aria-hidden />
            </label>
            <button aria-pressed={mirror} onClick={() => setMirror(!mirror)}>
              <FlipHorizontal2 aria-hidden /> Cermin {mirror && <Check aria-hidden size={16} />}
            </button>
            <button className="w-full" aria-pressed={sound} onClick={() => {
              shutter?.setEnabled(!sound)
              setSound(!sound)
            }}>
              {sound ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />}
              Suara rana {sound && <Check aria-hidden size={16} />}
            </button>
          </div>
        ) : status !== 'opening' && (
          <button className="camera-retry" onClick={() => switchCamera('user')}>
            <RefreshCw aria-hidden size={18} /> Coba lagi
          </button>
        )}
        <label className={status === 'live' ? 'gallery-input' : 'gallery-input primary'}>
          <Images aria-hidden /> Pilih dari galeri
          <input type="file" accept="image/jpeg,image/png" onChange={event => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (file) {
              if (onFile) onFile(file)
              else setFilename(file.name)
            }
          }} />
        </label>
        {filename && <p>{filename}</p>}
      </div>
    </main>
  )
}
