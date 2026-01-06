import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

export default function HomePage() {
  const navigate = useNavigate()
  const { token, logout } = useAuthStore()

  return (
    <div className="min-h-screen w-full bg-white">
      <div className="mx-auto max-w-5xl p-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-gray-900">首页（占位）</h1>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">token: {token ?? 'null'}</span>
            <button
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
              onClick={() => navigate('/login')}
            >
              去登录
            </button>
            <button
              className="rounded-md border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50"
              onClick={() => navigate('/chat')}
            >
              进入聊天
            </button>
            <button
              className="rounded-md bg-gray-900 px-3 py-1.5 text-sm text-white hover:bg-black"
              onClick={logout}
            >
              Logout
            </button>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-gray-200 p-4 text-gray-700">
         聊天 UI（组件、消息列表、输入框、表情、文件传输等）。
          <div className="mt-3">
            <button
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              onClick={() => navigate('/chat')}
            >
              打开聊天界面
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
