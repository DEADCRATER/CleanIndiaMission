import React, { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import authService from '../../api/authService'
import { checkPasswordStrength, getStrengthText, getStrengthColor } from '../../utils/validators'
import { INDIAN_CITIES } from '../../constants'

const Register = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    profilePhoto: null,
    profilePhotoPreview: null,
    password: '',
    confirmPassword: '',
    address: '',
    city: '',
    pincode: '',
    agreeTerms: false
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [focusedField, setFocusedField] = useState(null)
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [currentStep, setCurrentStep] = useState(1)
  const fileInputRef = useRef(null)

  const handlePasswordChange = (password) => {
    setPasswordStrength(checkPasswordStrength(password))
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
    if (name === 'password') {
      handlePasswordChange(value)
    }
    setError('')
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Photo size should be less than 5MB')
        return
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file')
        return
      }
      setFormData({
        ...formData,
        profilePhoto: file,
        profilePhotoPreview: URL.createObjectURL(file)
      })
      toast.success('Photo uploaded successfully!')
    }
  }

  const validateStep1 = () => {
    if (!formData.fullName.trim()) {
      setError('Please enter your full name')
      return false
    }
    if (!formData.email.trim()) {
      setError('Please enter your email address')
      return false
    }
    if (!formData.phone.trim()) {
      setError('Please enter your phone number')
      return false
    }
    if (formData.phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number')
      return false
    }
    return true
  }

  const validateStep2 = () => {
    if (!formData.address.trim()) {
      setError('Please enter your address')
      return false
    }
    if (!formData.city) {
      setError('Please select your city')
      return false
    }
    if (!formData.pincode.trim()) {
      setError('Please enter your pincode')
      return false
    }
    if (formData.pincode.length !== 6) {
      setError('Please enter a valid 6-digit pincode')
      return false
    }
    return true
  }

  const handleNextStep = () => {
    setError('')
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2)
      toast.info('Step 1 completed! Now enter your address', {
        position: "top-right",
        autoClose: 2000
      })
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3)
      toast.info('Step 2 completed! Now set your password', {
        position: "top-right",
        autoClose: 2000
      })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Final Validations
    if (!formData.password) {
      setError('Please create a password')
      setLoading(false)
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }
    if (passwordStrength < 2) {
      setError('Please create a stronger password')
      setLoading(false)
      return
    }
    if (!formData.agreeTerms) {
      setError('Please agree to the Terms & Conditions')
      setLoading(false)
      return
    }

    // Create FormData for API call
    const formDataToSend = new FormData()
    formDataToSend.append('fullName', formData.fullName)
    formDataToSend.append('email', formData.email)
    formDataToSend.append('phone', formData.phone)
    formDataToSend.append('password', formData.password)
    formDataToSend.append('address', formData.address)
    formDataToSend.append('city', formData.city)
    formDataToSend.append('pincode', formData.pincode)
    if (formData.profilePhoto) {
      formDataToSend.append('profilePhoto', formData.profilePhoto)
    }

    try {
      // Make API call using authService
      const data = await authService.register(formDataToSend)
      
      if (data.success) {
        // Show success toast
        toast.success('Account created successfully...', {
          position: "top-center",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          icon: '✅'
        })
        
        // Redirect to homepage after 3 seconds
        setTimeout(() => {
          navigate('/')
        }, 3000)
      } else {
        toast.error(data.message || 'Registration failed', {
          position: "top-right",
          autoClose: 4000
        })
        setError(data.message || 'Registration failed')
      }
    } catch (err) {
      console.error("Registration error:", err)
      let errorMessage = 'Registration failed. Please try again.'
      
      if (err.response) {
        errorMessage = err.response.data.message || 'Server error. Please try again.'
        if (err.response.status === 400) {
          errorMessage = 'Email or phone number already exists!'
        }
      } else if (err.request) {
        errorMessage = 'Cannot connect to server. Please check if backend is running.'
      }
      
      toast.error(errorMessage, {
        position: "top-right",
        autoClose: 4000
      })
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const indianCities = INDIAN_CITIES

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center px-4 py-12 relative overflow-hidden">
      
      {/* Toast Container */}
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
      
      {/* Animated Background Particles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse delay-2000"></div>
      </div>

      <div className="max-w-2xl w-full relative z-10 animate-fade-in-up">
        
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur-xl opacity-50 animate-pulse"></div>
            <div className="relative inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl shadow-2xl mb-4 transform hover:scale-110 transition-transform duration-300">
              <span className="text-5xl animate-bounce">👤</span>
            </div>
          </div>
          <h2 className="text-4xl font-bold text-white mb-2">
            Create Account
          </h2>
          <p className="text-gray-400">Join as a Citizen and start making your city clean</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-md mx-auto">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 cursor-pointer ${
                    currentStep >= step 
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg' 
                      : 'bg-white/20 text-gray-400'
                  }`}
                  onClick={() => {
                    if (step === 1) setCurrentStep(1)
                    else if (step === 2 && validateStep1()) setCurrentStep(2)
                    else if (step === 3 && validateStep1() && validateStep2()) setCurrentStep(3)
                    else toast.warning('Please complete previous step first')
                  }}
                >
                  {step}
                </div>
                {step < 3 && (
                  <div className={`w-16 h-0.5 mx-2 transition-all duration-300 ${
                    currentStep > step ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-white/20'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between max-w-md mx-auto mt-2 text-xs text-gray-400">
            <span>Personal Info</span>
            <span>Address Details</span>
            <span>Security</span>
          </div>
        </div>

        {/* Registration Form */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
          
          <form onSubmit={handleSubmit}>
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div className="space-y-5 animate-fade-in">
                {/* Profile Photo Upload */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Profile Photo
                  </label>
                  <div className="flex items-center gap-6">
                    <div 
                      className="relative w-24 h-24 rounded-full bg-white/20 border-2 border-dashed border-white/30 flex items-center justify-center cursor-pointer hover:border-emerald-500 transition-all duration-300 overflow-hidden group"
                      onClick={() => fileInputRef.current.click()}
                    >
                      {formData.profilePhotoPreview ? (
                        <img 
                          src={formData.profilePhotoPreview} 
                          alt="Profile Preview" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center">
                          <span className="text-3xl">📷</span>
                          <p className="text-xs text-gray-400 mt-1">Upload</p>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <span className="text-white text-xs">Change</span>
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                    <div className="text-sm text-gray-400">
                      <p>Upload your profile photo</p>
                      <p className="text-xs">Max size: 5MB (JPG, PNG)</p>
                    </div>
                  </div>
                </div>

                {/* Full Name */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Full Name <span className="text-red-400">*</span>
                  </label>
                  <div className={`relative transition-all duration-300 ${focusedField === 'fullName' ? 'transform scale-105' : ''}`}>
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                      👤
                    </span>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      onFocus={() => setFocusedField('fullName')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full pl-12 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Email Address <span className="text-red-400">*</span>
                  </label>
                  <div className={`relative transition-all duration-300 ${focusedField === 'email' ? 'transform scale-105' : ''}`}>
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                      📧
                    </span>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      onFocus={() => setFocusedField('email')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full pl-12 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                      placeholder="Enter your email address"
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">We'll send verification email</p>
                </div>

                {/* Phone Number */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Phone Number <span className="text-red-400">*</span>
                  </label>
                  <div className={`relative transition-all duration-300 ${focusedField === 'phone' ? 'transform scale-105' : ''}`}>
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                      📱
                    </span>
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
                      required
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">We'll send OTP for verification</p>
                </div>
              </div>
            )}

            {/* Step 2: Address Details */}
            {currentStep === 2 && (
              <div className="space-y-5 animate-fade-in">
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Address <span className="text-red-400">*</span>
                  </label>
                  <div className={`relative transition-all duration-300 ${focusedField === 'address' ? 'transform scale-105' : ''}`}>
                    <span className="absolute left-3 top-3 text-gray-400 text-lg">
                      📍
                    </span>
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      onFocus={() => setFocusedField('address')}
                      onBlur={() => setFocusedField(null)}
                      rows="2"
                      className="w-full pl-12 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                      placeholder="Enter your complete address"
                      required
                    ></textarea>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-300 font-semibold mb-2">
                      City <span className="text-red-400">*</span>
                    </label>
                    <div className={`relative transition-all duration-300 ${focusedField === 'city' ? 'transform scale-105' : ''}`}>
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                        🏙️
                      </span>
                      <select
                        name="city"
                        value={formData.city}
                        onChange={handleInputChange}
                        onFocus={() => setFocusedField('city')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all appearance-none"
                        required
                      >
                        <option value="" className="text-gray-900">Select city</option>
                        {indianCities.map(city => (
                          <option key={city} value={city} className="text-gray-900">{city}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-300 font-semibold mb-2">
                      Pincode <span className="text-red-400">*</span>
                    </label>
                    <div className={`relative transition-all duration-300 ${focusedField === 'pincode' ? 'transform scale-105' : ''}`}>
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                        📬
                      </span>
                      <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleInputChange}
                        onFocus={() => setFocusedField('pincode')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full pl-12 pr-4 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                        placeholder="Enter 6-digit pincode"
                        maxLength="6"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Password & Security */}
            {currentStep === 3 && (
              <div className="space-y-5 animate-fade-in">
                {/* Password */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Create Password <span className="text-red-400">*</span>
                  </label>
                  <div className={`relative transition-all duration-300 ${focusedField === 'password' ? 'transform scale-105' : ''}`}>
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                      🔒
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      onFocus={() => setFocusedField('password')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full pl-12 pr-12 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                      placeholder="Create a strong password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition"
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  
                  {/* Password Strength Indicator */}
                  {formData.password && (
                    <div className="mt-2">
                      <div className="flex gap-1 h-1.5">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`flex-1 rounded-full transition-all duration-300 ${
                              passwordStrength >= level ? getStrengthColor(passwordStrength) : 'bg-white/20'
                            }`}
                          ></div>
                        ))}
                      </div>
                      <p className={`text-xs mt-1 ${getStrengthColor(passwordStrength).replace('bg-', 'text-')}`}>
                        Password Strength: {getStrengthText(passwordStrength)}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Use 6+ characters with letters, numbers & symbols
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Confirm Password <span className="text-red-400">*</span>
                  </label>
                  <div className={`relative transition-all duration-300 ${focusedField === 'confirmPassword' ? 'transform scale-105' : ''}`}>
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">
                      🔐
                    </span>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      onFocus={() => setFocusedField('confirmPassword')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full pl-12 pr-12 py-3 bg-white/20 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                      placeholder="Confirm your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition"
                    >
                      {showConfirmPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                  {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                    <p className="text-xs text-red-400 mt-1 animate-shake">⚠️ Passwords do not match</p>
                  )}
                  {formData.confirmPassword && formData.password === formData.confirmPassword && formData.password && (
                    <p className="text-xs text-green-400 mt-1">✓ Passwords match</p>
                  )}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="mt-4 p-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-300 text-sm animate-shake">
                <span className="mr-2">⚠️</span> {error}
              </div>
            )}

            {/* Terms & Conditions (Step 3 only) */}
            {currentStep === 3 && (
              <div className="mt-6">
                <label className="flex items-center cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      name="agreeTerms"
                      checked={formData.agreeTerms}
                      onChange={handleInputChange}
                      className="sr-only peer"
                    />
                    <div className="w-5 h-5 border-2 border-gray-400 rounded-md peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-emerald-500 peer-checked:to-teal-500 transition-all"></div>
                    {formData.agreeTerms && (
                      <div className="absolute inset-0 flex items-center justify-center text-white text-xs">✓</div>
                    )}
                  </div>
                  <span className="ml-2 text-sm text-gray-300 group-hover:text-white transition">
                    I agree to the <Link to="/terms" className="text-emerald-400 hover:underline">Terms & Conditions</Link> and <Link to="/privacy" className="text-emerald-400 hover:underline">Privacy Policy</Link>
                  </span>
                </label>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-8">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep(currentStep - 1)}
                  className="flex-1 py-3 bg-white/20 border border-white/30 text-white font-semibold rounded-xl hover:bg-white/30 transition-all duration-300"
                >
                  ← Back
                </button>
              )}
              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
                >
                  Continue →
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className={`flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                    loading ? 'opacity-70 cursor-not-allowed' : 'hover:shadow-2xl hover:scale-105'
                  }`}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Creating Account...
                    </>
                  ) : (
                    <>
                      <span>Create Account</span>
                      <span>→</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          {/* Login Link */}
          <p className="text-center text-gray-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-white font-semibold hover:underline transition">
              Login here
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
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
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
        .animate-fade-in {
          animation: fade-in 0.4s ease-out;
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  )
}

export default Register