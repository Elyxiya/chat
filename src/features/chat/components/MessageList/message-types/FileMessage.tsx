import { useMemo } from 'react'
import { formatBytes, isImageFileName } from '@/features/chat/utils/format'
import { useImagePreview } from '@/features/chat/components/Lightbox/useImagePreview'

export default function FileMessage({
  fileName,
  fileSize,
  url,
  mime,
}: {
  fileName: string
  fileSize?: number
  url?: string
  mime?: string
}) {
  const show = useImagePreview((s) => s.show)

  const sizeText = formatBytes(fileSize)
  const isImage = useMemo(
    () => Boolean(url) && (mime?.startsWith('image/') || isImageFileName(fileName)),
    [url, mime, fileName],
  )

  return (
    <div className="min-w-[220px]">
      <div className="text-sm font-semibold">📄 {fileName}</div>
      <div className="mt-1 text-xs opacity-80">文件{sizeText ? ` · ${sizeText}` : ''}</div>

      {isImage && url && (
        <button
          type="button"
          className="mt-2 block w-full overflow-hidden rounded-lg border border-white/20 bg-black/10"
          onClick={() => show(url, fileName)}
          title="点击预览"
        >
          <img
            src={url}
            alt={fileName}
            className="max-h-56 w-full object-contain"
            draggable={false}
          />
        </button>
      )}

      <div className="mt-2">
        {url ? (
          <a
            className="inline-flex items-center rounded-md bg-white/20 px-2 py-1 text-xs hover:bg-white/30"
            href={url}
            download={fileName}
          >
            下载
          </a>
        ) : (
          <button className="rounded-md bg-white/20 px-2 py-1 text-xs hover:bg-white/30" disabled>
            下载（占位）
          </button>
        )}
      </div>
    </div>
  )
}
