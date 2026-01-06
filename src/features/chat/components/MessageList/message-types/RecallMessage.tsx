export default function RecallMessage({ isCurrentUser }: { isCurrentUser: boolean }) {
  return (
    <div className="rounded-md bg-gray-100 px-3 py-2 text-xs text-gray-600">
      {isCurrentUser ? '你撤回了一条消息' : '对方撤回了一条消息'}
    </div>
  )
}
