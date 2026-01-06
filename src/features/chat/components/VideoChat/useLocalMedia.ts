import { useCallback, useEffect, useRef, useState } from 'react'

export type LocalMediaState = {
  status: 'idle' | 'requesting' | 'ready' | 'error'
  error?: string
  stream: MediaStream | null
  audioEnabled: boolean
  videoEnabled: boolean
}

export function useLocalMedia({
  wantAudio,
  wantVideo,
}: {
  wantAudio: boolean
  wantVideo: boolean
}) {
  const [state, setState] = useState<LocalMediaState>({
    status: 'idle',
    stream: null,
    audioEnabled: wantAudio,
    videoEnabled: wantVideo,
  })

  const streamRef = useRef<MediaStream | null>(null)

  const stop = useCallback(() => {
    const s = streamRef.current
    if (s) {
      s.getTracks().forEach((t) => t.stop())
    }
    streamRef.current = null
    setState((prev) => ({ ...prev, status: 'idle', stream: null }))
  }, [])

  const request = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, status: 'requesting', error: undefined }))
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: wantAudio,
        video: wantVideo,
      })
      streamRef.current = stream
      setState((prev) => ({
        ...prev,
        status: 'ready',
        stream,
        audioEnabled: wantAudio,
        videoEnabled: wantVideo,
      }))
      return stream
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setState((prev) => ({ ...prev, status: 'error', error: msg, stream: null }))
      return null
    }
  }, [wantAudio, wantVideo])

  const setAudioEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, audioEnabled: enabled }))
    const s = streamRef.current
    if (!s) return
    s.getAudioTracks().forEach((t) => {
      t.enabled = enabled
    })
  }, [])

  const setVideoEnabled = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, videoEnabled: enabled }))
    const s = streamRef.current
    if (!s) return
    s.getVideoTracks().forEach((t) => {
      t.enabled = enabled
    })
  }, [])

  // cleanup on unmount
  useEffect(() => stop, [stop])

  return {
    ...state,
    request,
    stop,
    setAudioEnabled,
    setVideoEnabled,
  }
}






