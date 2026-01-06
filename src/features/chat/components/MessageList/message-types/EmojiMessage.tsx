export default function EmojiMessage({ src }: { src: string }) {
  // If src is an emoji text, just render it; if it's a url, render img
  const isUrl = /^https?:\/\//.test(src) || src.startsWith('/')
  if (!isUrl) return <span className="text-xl leading-none">{src}</span>
  return <img src={src} alt="emoji" className="inline-block h-8 w-8" draggable={false} />
}
