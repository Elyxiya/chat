import { create } from 'zustand'

type ImagePreviewState = {
  open: boolean
  src: string | null
  alt?: string
  show: (src: string, alt?: string) => void
  close: () => void
}

export const useImagePreview = create<ImagePreviewState>((set) => ({
  open: false,
  src: null,
  alt: undefined,
  show: (src, alt) => set({ open: true, src, alt }),
  close: () => set({ open: false, src: null }),
}))
