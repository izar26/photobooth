export type CameraChoice = 'user' | 'environment' | { deviceId: string }

export function stopCamera(stream: MediaStream): void {
  stream.getTracks().forEach(track => track.stop())
}

export async function openCamera(video: HTMLVideoElement, choice: CameraChoice, signal: AbortSignal): Promise<MediaStream> {
  signal.throwIfAborted()
  if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('Kamera tidak tersedia', 'NotSupportedError')
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      width: { ideal: 1920 }, height: { ideal: 1080 },
      ...(typeof choice === 'string' ? { facingMode: { ideal: choice } } : { deviceId: { exact: choice.deviceId } }),
    },
  })

  // getUserMedia tidak mendukung AbortSignal. Izin bisa datang setelah pengguna keluar.
  if (signal.aborted) {
    stopCamera(stream)
    signal.throwIfAborted()
  }
  function release() {
    if (video.srcObject === stream) video.srcObject = null
    stopCamera(stream)
  }
  signal.addEventListener('abort', release, { once: true })
  try {
    video.playsInline = true
    video.muted = true
    video.srcObject = stream
    await video.play()
    signal.throwIfAborted()
    return stream
  } catch (error) {
    signal.throwIfAborted()
    signal.removeEventListener('abort', release)
    release()
    throw error
  }
}

export async function capture(video: HTMLVideoElement, mirror: boolean): Promise<Blob> {
  const { videoWidth: width, videoHeight: height } = video
  if (!width || !height) throw new Error('Kamera belum siap.')
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Foto tidak dapat dibuat.')
  if (mirror) {
    context.translate(width, 0)
    context.scale(-1, 1)
  }
  context.drawImage(video, 0, 0, width, height)
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Foto tidak dapat disimpan.')), 'image/jpeg', 0.96)
  })
}
