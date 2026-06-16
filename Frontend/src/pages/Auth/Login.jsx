import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import authService from '../../api/authService'
import storage from '../../utils/storage'
import { ROLES, TEST_CREDENTIALS } from '../../constants'

const Login = () => {
  const navigate = useNavigate()
  const [selectedRole, setSelectedRole] = useState('user')
  const [loginMethod, setLoginMethod] = useState('email')
  const [formData, setFormData] = useState({
    email: '',
    phone: '',
    password: '',
    rememberMe: false
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [error, setError] = useState('')
  const [focusedField, setFocusedField] = useState(null)

  useEffect(() => {
    document.body.style.overflow = 'auto'
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [])

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleQuickLogin = (roleKey) => {
    const creds = TEST_CREDENTIALS[roleKey];
    if (!creds) return;

    setSelectedRole(creds.role);
    setFormData({
      ...formData,
      email: creds.email,
      phone: creds.phone,
      password: creds.password
    });
    setLoginMethod('email');
    
    toast.info(`Signing in as ${creds.name}...`, {
      position: "top-center",
      autoClose: 1000
    });

    // Small delay to let state update then submit
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} };
      handleSubmit(fakeEvent, creds);
    }, 500);
  };

  const handleSubmit = async (e, quickCreds = null) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');

    // Validation for manual login
    if (!quickCreds) {
      if (loginMethod === 'email' && !formData.email) {
        setError('Please enter your email');
        setLoading(false);
        return;
      }
      if (loginMethod === 'phone' && !formData.phone) {
        setError('Please enter your phone number');
        setLoading(false);
        return;
      }
      if (!formData.password) {
        setError('Please enter your password');
        setLoading(false);
        return;
      }
    }

    try {
      // Prepare login data
      const loginData = quickCreds ? {
        email: quickCreds.email,
        password: quickCreds.password,
        role: quickCreds.role
      } : {
        email: loginMethod === "email" ? formData.email : "",
        phone: loginMethod === "phone" ? formData.phone : "",
        password: formData.password,
        role: selectedRole
      };

      // Make API call using authService
      const data = await authService.login(loginData);

      if (data.success || data.token) {
        // Save data to storage using storage utility
        storage.setToken(data.token);
        storage.setUser({
          ...data.user,
          role: data.user?.role || (quickCreds?.role || selectedRole)
        });
        
        if (formData.rememberMe) {
          storage.setItem("rememberMe", "true");
        }

        // Show success toast
        toast.success(`Welcome back, ${data.user?.name || (quickCreds?.name || 'User')}! 🎉`, {
          position: "top-center",
          autoClose: 2000
        });

        // Redirect based on role
        setTimeout(() => {
          const roleConfig = ROLES.find(r => r.id === (quickCreds?.role || selectedRole));
          if (roleConfig) {
            navigate(roleConfig.redirect);
          }
        }, 2000);
      } else {
        toast.error(data.message || 'Invalid credentials', {
          position: "top-right",
          autoClose: 4000
        });
        setError(data.message || 'Invalid credentials');
      }
    } catch (err) {
      console.error("Login error:", err);
      
      let errorMessage = 'Login failed. Please try again.';
      
      if (err.response) {
        errorMessage = err.response.data.message || 'Invalid email/phone or password';
        if (err.response.status === 401) {
          errorMessage = 'Invalid credentials. Please check your login details.';
        } else if (err.response.status === 404) {
          errorMessage = 'User not found. Please register first.';
        }
      } else if (err.request) {
        errorMessage = 'Cannot connect to server. Please check if backend is running.';
      }
      
      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 4000
      });
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedUsers = async () => {
    setSeeding(true)
    try {
      const data = await authService.seedTestUsers()
      if (data.success) {
        toast.success(data.message || 'Test users verified on backend! 🚀', {
          position: "top-center",
          autoClose: 3000
        })
      }
    } catch (err) {
      console.error("Seeding error:", err)
      toast.error('Failed to verify credentials on backend', {
        position: "top-right"
      })
    } finally {
      setSeeding(false)
    }
  }

  const roles = ROLES

  const currentRole = roles.find(r => r.id === selectedRole)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />
      
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse delay-2000"></div>
      </div>

      <div className="max-w-md w-full relative z-10 animate-fade-in-up">
        
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className={`absolute inset-0 bg-gradient-to-r ${currentRole?.gradient} rounded-2xl blur-xl opacity-50 animate-pulse`}></div>
            <div className={`relative inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r ${currentRole?.gradient} rounded-2xl shadow-2xl mb-4 transform hover:scale-110 transition-transform duration-300`}>
              <span className="text-5xl animate-bounce">♻️</span>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-white mb-2">Welcome Back</h2>
          <p className="text-gray-400">Login to continue to your account</p>
        </div>

        <div className="mb-8">
          <div className="grid grid-cols-3 gap-4">
            {roles.map((role) => (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className={`group relative p-4 rounded-2xl transition-all duration-300 text-center ${
                  selectedRole === role.id
                    ? `bg-gradient-to-br ${role.gradient} shadow-2xl scale-105`
                    : 'bg-white/10 backdrop-blur-sm hover:bg-white/20 border border-white/20'
                }`}
              >
                {selectedRole === role.id && (
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs animate-pulse">
                    ✓
                  </div>
                )}
                <div className={`text-4xl mb-2 transition-transform duration-300 ${selectedRole === role.id ? 'scale-110' : 'group-hover:scale-110'}`}>
                  {role.icon}
                </div>
                <div className={`font-bold text-sm ${selectedRole === role.id ? 'text-white' : 'text-gray-300'}`}>
                  {role.name}
                </div>
                <div className="text-xs text-gray-400 mt-1 hidden sm:block">
                  {role.description}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
          
          <div className="flex gap-2 mb-6 p-1 bg-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => setLoginMethod('email')}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                loginMethod === 'email'
                  ? `bg-gradient-to-r ${currentRole?.gradient} text-white shadow-lg`
                  : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <span>📧</span> Email
            </button>
            <button
              type="button"
              onClick={() => setLoginMethod('phone')}
              className={`flex-1 py-2.5 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                loginMethod === 'phone'
                  ? `bg-gradient-to-r ${currentRole?.gradient} text-white shadow-lg`
                  : 'text-gray-300 hover:bg-white/10'
              }`}
            >
              <span>📱</span> Phone
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {loginMethod === 'email' && (
              <div className="mb-5">
                <label className="block text-gray-300 font-semibold mb-2">Email Address</label>
                <div className={`relative transition-all duration-300 ${focusedField === 'email' ? 'transform scale-105' : ''}`}>
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">📧</span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    className="w-full pl-12 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                    placeholder="Enter your email"
                  />
                </div>
              </div>
            )}

            {loginMethod === 'phone' && (
              <div className="mb-5">
                <label className="block text-gray-300 font-semibold mb-2">Phone Number</label>
                <div className={`relative transition-all duration-300 ${focusedField === 'phone' ? 'transform scale-105' : ''}`}>
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">📱</span>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                    className="w-full pl-12 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                    placeholder="Enter 10-digit mobile number"
                    maxLength="10"
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">Enter 10-digit mobile number</p>
              </div>
            )}

            <div className="mb-5">
              <label className="block text-gray-300 font-semibold mb-2">Password</label>
              <div className={`relative transition-all duration-300 ${focusedField === 'password' ? 'transform scale-105' : ''}`}>
                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  className="w-full pl-12 pr-12 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition"
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300 text-sm animate-shake">
                <span className="mr-2">⚠️</span> {error}
              </div>
            )}

            <div className="flex justify-between items-center mb-8">
              <label className="flex items-center cursor-pointer group">
                <div className="relative">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={(e) => setFormData({...formData, rememberMe: e.target.checked})}
                    className="sr-only peer"
                  />
                  <div className="w-5 h-5 border-2 border-gray-400 rounded-md peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-emerald-500 peer-checked:to-teal-500 transition-all"></div>
                  {formData.rememberMe && (
                    <div className="absolute inset-0 flex items-center justify-center text-white text-xs">✓</div>
                  )}
                </div>
                <span className="ml-2 text-sm text-gray-300 group-hover:text-white transition">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-gray-300 hover:text-white transition">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`relative w-full py-3.5 bg-gradient-to-r ${currentRole?.gradient} text-white font-semibold rounded-xl transition-all duration-300 overflow-hidden group ${
                loading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-2xl hover:scale-105'
              }`}
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Logging in...
                  </>
                ) : (
                  <>
                    <span>Login as {currentRole?.name}</span>
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </>
                )}
              </span>
            </button>
          </form>

          <div className="mt-8 p-4 bg-white/5 rounded-xl border border-white/10">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <p className="text-xs text-gray-400 flex items-center gap-2">
                <span>🔐</span> Demo Credentials
              </p>
              <button
                type="button"
                onClick={handleSeedUsers}
                disabled={seeding}
                className={`text-[10px] px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 transition-all flex items-center gap-1 ${
                  seeding ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {seeding ? (
                  <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : '⚡'} 
                {seeding ? 'Verifying...' : 'Verify on Backend'}
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
               <div className="text-center p-2 rounded-lg bg-white/5 border border-white/5 hover:border-emerald-500/30 transition-all flex flex-col justify-between">
                <div>
                  <p className="font-semibold text-emerald-400">👤 Citizen</p>
                  <p className="text-gray-400 text-[9px] truncate">{TEST_CREDENTIALS.CITIZEN.email}</p>
                  <p className="text-gray-500 text-[9px]">{TEST_CREDENTIALS.CITIZEN.password}</p>
                </div>
                <button 
                  onClick={() => handleQuickLogin('CITIZEN')}
                  className="mt-2 w-full py-1 bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded hover:bg-emerald-500 hover:text-white transition-all uppercase tracking-tighter"
                >
                  Sign In
                </button>
              </div>
              <div className="text-center p-2 rounded-lg bg-white/5 border border-white/5 hover:border-blue-500/30 transition-all flex flex-col justify-between">
                <div>
                  <p className="font-semibold text-blue-400">🔧 Worker</p>
                  <p className="text-gray-400 text-[9px] truncate">{TEST_CREDENTIALS.WORKER.email}</p>
                  <p className="text-gray-500 text-[9px]">{TEST_CREDENTIALS.WORKER.password}</p>
                </div>
                <button 
                  onClick={() => handleQuickLogin('WORKER')}
                  className="mt-2 w-full py-1 bg-blue-500/20 text-blue-400 text-[10px] font-bold rounded hover:bg-blue-500 hover:text-white transition-all uppercase tracking-tighter"
                >
                  Sign In
                </button>
              </div>
              <div className="text-center p-2 rounded-lg bg-white/5 border border-white/5 hover:border-purple-500/30 transition-all flex flex-col justify-between">
                <div>
                  <p className="font-semibold text-purple-400">👨‍💼 Admin</p>
                  <p className="text-gray-400 text-[9px] truncate">{TEST_CREDENTIALS.ADMIN.email}</p>
                  <p className="text-gray-500 text-[9px]">{TEST_CREDENTIALS.ADMIN.password}</p>
                </div>
                <button 
                  onClick={() => handleQuickLogin('ADMIN')}
                  className="mt-2 w-full py-1 bg-purple-500/20 text-purple-400 text-[10px] font-bold rounded hover:bg-purple-500 hover:text-white transition-all uppercase tracking-tighter"
                >
                  Sign In
                </button>
              </div>
            </div>
          </div>

          <p className="text-center text-gray-400 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-white font-semibold hover:underline transition">
              Sign up now
            </Link>
          </p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out;
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  )
}

export default Login