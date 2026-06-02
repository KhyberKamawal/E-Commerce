import { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { login } from '../store/authSlice'
import { toast } from 'react-toastify'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { userInfo, error, loading } = useSelector((state) => state.auth)
  const location = useLocation()

  const from = location.state?.from?.pathname || '/'

  useEffect(() => {
    if (userInfo) {
      const redirectPath = userInfo.user?.role === 'admin' ? '/admin' : from
      navigate(redirectPath, { replace: true })
    }
    if (error) {
      toast.error(error)
    }
  }, [userInfo, error, navigate, from])

  const submitHandler = (e) => {
    e.preventDefault()
    dispatch(login({ email, password }))
  }

  const fillDemoCredentials = (role) => {
    if (role === 'admin') {
      setEmail('admin@example.com')
      setPassword('Admin123')
    } else {
      setEmail('user@example.com')
      setPassword('User123')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-xl shadow-xl p-8 mb-6">
          <h1 className="text-3xl font-bold mb-6 text-center text-gray-900">Welcome Back!</h1>
          <form onSubmit={submitHandler}>
            <div className="mb-4">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
              <input
                type="password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition duration-200 disabled:opacity-50"
              disabled={loading}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
          <p className="mt-6 text-center text-gray-600">
            Don't have an account? <Link to="/register" className="text-blue-600 font-semibold hover:underline">Create one</Link>
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-xl p-6">
          <h2 className="text-xl font-bold mb-4 text-center text-gray-900">Demo Accounts</h2>
          <div className="space-y-4">
            <button
              onClick={() => fillDemoCredentials('admin')}
              className="w-full flex items-center justify-between bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 px-4 rounded-lg hover:from-purple-600 hover:to-indigo-700 transition duration-200"
            >
              <span className="font-semibold">Admin Account</span>
              <span className="text-sm">admin@example.com</span>
            </button>
            <button
              onClick={() => fillDemoCredentials('user')}
              className="w-full flex items-center justify-between bg-gradient-to-r from-blue-500 to-cyan-600 text-white py-3 px-4 rounded-lg hover:from-blue-600 hover:to-cyan-700 transition duration-200"
            >
              <span className="font-semibold">User Account</span>
              <span className="text-sm">user@example.com</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
