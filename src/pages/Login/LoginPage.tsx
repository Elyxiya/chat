import { useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/auth'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const setToken = useAuthStore((s) => s.setToken)

  const from = (location.state as { from?: string } | null)?.from || '/chat'

  return (
    <div className="min-h-screen w-full bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow p-6">
        <h1 className="text-xl font-semibold text-gray-900">登录</h1>
        <p className="mt-1 text-sm text-gray-500">chat</p>

        <div className="mt-6 space-y-3">
          <label className="block">
            <span className="text-sm text-gray-700">用户名</span>
            <input
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              placeholder="请输入用户名"
            />
          </label>

          <label className="block">
            <span className="text-sm text-gray-700">密码</span>
            <input
              type="password"
              className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              placeholder="请输入密码"
            />
          </label>

          <button
            className="mt-2 w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 active:bg-indigo-800"
            onClick={() => {
              // TODO: replace with real login API
              setToken('dev-token')
              navigate(from, { replace: true })
            }}
          >
            登录
          </button>

          <button
            className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            onClick={() => navigate('/', { replace: true })}
          >
            返回首页
          </button>
        </div>
      </div>
    </div>
  )
}
