import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import { cn } from '@/features/chat/components/primitives/cn'
import type { User } from '@/features/chat/types'

export type MsgNode =
  | { type: 'text'; content: string }
  | { type: 'at'; content: string } // JSON string of User

export type MsgInputRef = {
  focus: () => void
  insertText: (text: string) => void
  getNodeList: () => MsgNode[]
  getPlainText: () => string
}

type SelectionState = {
  sel: Selection | null
  range: Range | null
  node: Node | null
  offset: number
}

export default forwardRef<MsgInputRef, {
  value: string
  onChange: (v: string) => void
  onSend: () => void
  users: User[]
  enableAt?: boolean
}> (function MsgInput(
  { value, onChange, onSend, users, enableAt = true },
  ref,
) {
  const inputRef = useRef<HTMLDivElement | null>(null)

  const [selection, setSelection] = useState<SelectionState>({
    sel: null,
    range: null,
    node: null,
    offset: 0,
  })

  const [popupPos, setPopupPos] = useState({ x: 0, y: 0 })
  const [showPopup, setShowPopup] = useState(false)
  const [searchKey, setSearchKey] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  const nodeListRef = useRef<MsgNode[]>([])

  const filteredUsers = useMemo(() => {
    if (!enableAt) return []
    if (!searchKey) return users
    return users.filter((u) => u.name.includes(searchKey))
  }, [users, searchKey, enableAt])

  const updateSelection = () => {
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0) return
    const range = sel.getRangeAt(0)
    setSelection({
      sel,
      range,
      node: range.endContainer,
      offset: range.endOffset,
    })
  }

  const updateNodeList = () => {
    const el = inputRef.current
    if (!el) return

    const newNodeList: MsgNode[] = []
    const children = Array.from(el.childNodes)

    for (const n of children) {
      if (n.nodeName === '#text') {
        const text = n.textContent ?? ''
        if (text.length > 0) newNodeList.push({ type: 'text', content: text })
      } else if (n.nodeName === 'BUTTON') {
        const btn = n as HTMLButtonElement
        const userJson = btn.getAttribute('data-user')
        if (userJson) newNodeList.push({ type: 'at', content: userJson })
      }
    }

    nodeListRef.current = newNodeList
  }

  const checkAtPopup = () => {
    if (!enableAt) return

    const st = selection
    if (!st.node || st.node.nodeName !== '#text') {
      setShowPopup(false)
      setSearchKey('')
      return
    }

    const text = st.node.textContent ?? ''
    const prefix = text.slice(0, st.offset)
    const m = /@([^@]*)$/.exec(prefix)
    if (m && m.length >= 2) {
      setShowPopup(true)
      setSearchKey(m[1])
    } else {
      setShowPopup(false)
      setSearchKey('')
    }
  }

  const getAtPosition = () => {
    const st = selection
    if (!st.node) return { x: 0, y: 0 }

    const range = document.createRange()
    range.setStart(st.node, st.offset)
    range.collapse(true)
    const rect = range.getBoundingClientRect()

    let x = rect.left
    let y = rect.top

    // keep popup within input area
    const input = inputRef.current
    if (input) {
      const inputRect = input.getBoundingClientRect()
      const popupWidth = 180
      const right = inputRect.left + inputRect.width
      if (x + popupWidth > right) x = right - popupWidth
      if (x < inputRect.left) x = inputRect.left
      if (y < inputRect.top) y = inputRect.top
    }

    return { x, y }
  }

  useEffect(() => {
    if (showPopup) {
      setPopupPos(getAtPosition())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showPopup, selection.offset, selection.node])

  const onInput = () => {
    const el = inputRef.current
    if (!el) return
    onChange(el.innerText)
    updateNodeList()
  }

  useEffect(() => {
    // keep DOM in sync when external clears value
    const el = inputRef.current
    if (!el) return
    if (!value) {
      el.innerText = ''
      nodeListRef.current = []
    }
  }, [value])

  const scrollToSelected = () => {
    const list = document.querySelector('.at-mentions-popup') as HTMLDivElement | null
    if (!list) return
    const selected = list.children[selectedIndex] as HTMLElement | undefined
    if (!selected) return
    const listRect = list.getBoundingClientRect()
    const selRect = selected.getBoundingClientRect()
    if (selRect.top < listRect.top) {
      list.scrollTop -= listRect.top - selRect.top
    } else if (selRect.bottom > listRect.bottom) {
      list.scrollTop += selRect.bottom - listRect.bottom
    }
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const isEnter = e.key === 'Enter'
    const isUp = e.key === 'ArrowUp'
    const isDown = e.key === 'ArrowDown'
    const isTab = e.key === 'Tab'
    const isCtrlOrMeta = e.ctrlKey || e.metaKey

    if (isTab) e.preventDefault()

    if (showPopup && filteredUsers.length > 0) {
      if (isUp) {
        e.preventDefault()
        setSelectedIndex((i) => {
          const next = Math.max(0, i - 1)
          return next
        })
        setTimeout(scrollToSelected, 0)
        return
      }
      if (isDown) {
        e.preventDefault()
        setSelectedIndex((i) => {
          const next = Math.min(filteredUsers.length - 1, i + 1)
          return next
        })
        setTimeout(scrollToSelected, 0)
        return
      }
      if (isEnter) {
        e.preventDefault()
        const u = filteredUsers[selectedIndex]
        if (u) insertMention(u)
        return
      }
    }

    if (isEnter) {
      if (e.ctrlKey || e.shiftKey || e.metaKey) {
        // allow newline? original component blocks; we keep blocked for now
        e.preventDefault()
        return
      }
      e.preventDefault()
      onSend()
    }

    if (isCtrlOrMeta) {
      if (['B', '2', 'I', '9', 'U', 'F6'].includes(e.key)) {
        e.preventDefault()
      }
    }
  }

  const onKeyUp = (e: React.KeyboardEvent) => {
    updateSelection()
    if (e.key === '@') {
      setSelectedIndex(0)
      setShowPopup(true)
      setSearchKey('')
    } else {
      checkAtPopup()
    }
  }

  const onBlur = () => {
    updateSelection()
    // delay for click
    setTimeout(() => setShowPopup(false), 200)
  }

  const onFocus = () => {
    updateSelection()
    checkAtPopup()
  }

  const insertTextAtCursor = (text: string) => {
    const st = selection
    const sel = st.sel
    const range = st.range
    if (!sel || !range || !text) return

    range.deleteContents()

    const el = document.createElement('div')
    el.appendChild(document.createTextNode(text))

    const frag = document.createDocumentFragment()
    let node: ChildNode | null
    let last: ChildNode | null = null
    while ((node = el.firstChild)) {
      last = frag.appendChild(node)
    }

    range.insertNode(frag)
    if (last) {
      const newRange = range.cloneRange()
      newRange.setStartAfter(last)
      newRange.collapse(true)
      sel.removeAllRanges()
      sel.addRange(newRange)
    }

    onInput()
  }

  const insertMention = (user: User) => {
    if (!enableAt) return

    const el = inputRef.current
    if (!el || !selection.node) return

    const node = selection.node
    let offset = selection.offset

    // find '@' backwards
    while (offset > 0) {
      if ((node.textContent ?? '')[offset - 1] === '@') break
      offset--
    }

    const range = document.createRange()
    range.setStart(node, Math.max(0, offset - 1))
    range.setEnd(node, selection.offset)
    range.deleteContents()

    const button = document.createElement('button')
    button.textContent = ` @${user.name} `
    button.setAttribute('data-user', JSON.stringify(user))
    button.contentEditable = 'false'
    button.className = 'mention-button'
    button.setAttribute(
      'style',
      `color: rgb(79 70 229);
       border: none;
       background: transparent;
       margin: 0 2px;
       font-size: inherit;`,
    )

    range.insertNode(button)
    range.setStartAfter(button)
    range.setEndAfter(button)

    const sel = window.getSelection()
    sel?.removeAllRanges()
    sel?.addRange(range)

    setShowPopup(false)

    el.dispatchEvent(new Event('input', { bubbles: true, cancelable: true }))
  }

  useImperativeHandle(
    ref,
    () => ({
      focus: () => inputRef.current?.focus(),
      insertText: (text) => insertTextAtCursor(text),
      getNodeList: () => nodeListRef.current,
      getPlainText: () => inputRef.current?.innerText ?? '',
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selection, showPopup, searchKey, selectedIndex, users],
  )

  return (
    <div className="relative w-full">
      {enableAt && showPopup && filteredUsers.length > 0 && (
        <div
          className="at-mentions-popup fixed z-50 w-[180px] max-h-[150px] -translate-y-full overflow-y-auto rounded-md border border-indigo-200 bg-white/80 p-1 text-gray-800 shadow backdrop-blur"
          style={{ top: popupPos.y - 10, left: popupPos.x }}
        >
          {filteredUsers.map((u, idx) => (
            <button
              key={u.id}
              type="button"
              className={cn(
                'w-full rounded px-2 py-1 text-left text-sm hover:bg-gray-100',
                idx === selectedIndex && 'bg-indigo-50',
              )}
              onClick={() => insertMention(u)}
            >
              {u.name}
            </button>
          ))}
        </div>
      )}

      <div
        ref={inputRef}
        tabIndex={0}
        contentEditable
        className={cn(
          'min-h-[44px] max-h-[120px] w-full overflow-y-auto whitespace-pre-wrap break-words rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none',
          'focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200',
        )}
        onInput={onInput}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={onBlur}
        onFocus={onFocus}
      />
    </div>
  )
})

