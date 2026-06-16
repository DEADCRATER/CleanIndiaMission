import React, { useState, useRef, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import wasteService from '../../api/wasteService'
import { WASTE_TYPES, SEVERITY_LEVELS } from '../../constants'

const ReportWaste = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isAnonymousMode = new URLSearchParams(location.search).get('mode') === 'anonymous'
  
  const [loading, setLoading] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)
  const [formData, setFormData] = useState({
    wasteType: '',
    description: '',
    location: {
      lat: null,
      lng: null,
      address: ''
    },
    wasteImage: null,
    wasteImagePreview: null,
    severity: 'medium',
    anonymous: isAnonymousMode
  })
  const [currentStep, setCurrentStep] = useState(1)
  const [wasteTypes] = useState(WASTE_TYPES)
  const [severityLevels] = useState(SEVERITY_LEVELS)
  const fileInputRef = useRef(null)

  useEffect(() => {
    // Get user's current location on component mount
    getCurrentLocation()
  }, [])

  const getCurrentLocation = () => {
    setLocationLoading(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          setFormData(prev => ({
            ...prev,
            location: {
              ...prev.location,
              lat: latitude,
              lng: longitude
            }
          }))
          
          // Get address from coordinates using wasteService
          try {
            const data = await wasteService.getAddressFromCoords(latitude, longitude)
            if (data && data.display_name) {
              setFormData(prev => ({
                ...prev,
                location: {
                  ...prev.location,
                  address: data.display_name
                }
              }))
            }
          } catch (error) {
            console.error('Error getting address:', error)
          }
          
          toast.success('Location detected successfully!', {
            position: "top-right",
            autoClose: 3000
          })
          setLocationLoading(false)
        },
        (error) => {
          console.error('Error getting location:', error)
          toast.error('Unable to get location. Please enter manually.', {
            position: "top-right",
            autoClose: 4000
          })
          setLocationLoading(false)
        }
      )
    } else {
      toast.error('Geolocation is not supported by your browser', {
        position: "top-right",
        autoClose: 4000
      })
      setLocationLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleLocationChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        [name]: value
      }
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('Image size should be less than 10MB')
        return
      }
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file')
        return
      }
      setFormData(prev => ({
        ...prev,
        wasteImage: file,
        wasteImagePreview: URL.createObjectURL(file)
      }))
      toast.success('Image uploaded successfully!')
    }
  }

  const validateStep1 = () => {
    if (!formData.wasteType) {
      toast.error('Please select waste type')
      return false
    }
    if (!formData.wasteImage) {
      toast.error('Please upload waste image')
      return false
    }
    if (!formData.description.trim()) {
      toast.error('Please enter description')
      return false
    }
    if (formData.description.length < 10) {
      toast.error('Please provide more detailed description (minimum 10 characters)')
      return false
    }
    return true
  }

  const validateStep2 = () => {
    if (!formData.location.lat || !formData.location.lng) {
      toast.error('Please select location')
      return false
    }
    return true
  }

  const handleNextStep = () => {
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2)
    }
  }

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateStep2()) return
    
    setLoading(true)

    const submitData = new FormData()
    submitData.append('wasteType', formData.wasteType)
    submitData.append('description', formData.description)
    submitData.append('lat', formData.location.lat)
    submitData.append('lng', formData.location.lng)
    submitData.append('address', formData.location.address)
    submitData.append('severity', formData.severity)
    submitData.append('anonymous', formData.anonymous)
    if (formData.wasteImage) {
      submitData.append('wasteImage', formData.wasteImage)
    }

    try {
      // Choose service method based on authentication status
      const isLogged = !!localStorage.getItem('token');
      const data = isLogged 
        ? await wasteService.reportWaste(submitData)
        : await wasteService.reportWasteAnonymous(submitData);

      if (data.success) {
        toast.success(isLogged ? 'Report submitted successfully!' : 'Anonymous report submitted! 🕵️', {
          position: "top-center",
          autoClose: 3000
        })
        
        // Reset form
        setFormData({
          wasteType: '',
          description: '',
          location: { lat: null, lng: null, address: '' },
          wasteImage: null,
          wasteImagePreview: null,
          severity: 'medium',
          anonymous: false
        })
        setCurrentStep(1)
        
        // Redirect after 3 seconds
        setTimeout(() => {
          navigate('/user-dashboard')
        }, 3000)
      } else {
        toast.error(data.message || 'Failed to submit report')
      }
    } catch (error) {
      console.error('Error submitting report:', error)
      if (error.response) {
        toast.error(error.response.data.message || 'Server error. Please try again.')
      } else if (error.request) {
        toast.error('Cannot connect to server. Please check your connection.')
      } else {
        toast.error('Failed to submit report. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const selectedWasteType = wasteTypes.find(w => w.id === formData.wasteType)

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 py-12 px-4 relative overflow-hidden">
      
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
      
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-emerald-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur-xl opacity-50 animate-pulse"></div>
            <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl shadow-2xl mb-4">
              <span className="text-4xl animate-bounce">🗑️</span>
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Report Waste</h1>
          <p className="text-gray-400">Help us keep your city clean by reporting waste</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-md mx-auto">
            {[1, 2].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                  currentStep >= step 
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg' 
                    : 'bg-white/20 text-gray-400'
                }`}>
                  {step}
                </div>
                {step < 2 && (
                  <div className={`w-16 h-0.5 mx-2 transition-all duration-300 ${
                    currentStep > step ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-white/20'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between max-w-md mx-auto mt-2 text-xs text-gray-400">
            <span>Waste Details</span>
            <span>Location & Submit</span>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/20">
          <form onSubmit={handleSubmit}>
            
            {/* Step 1: Waste Details */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-fade-in">
                {/* Waste Type Selection */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-3">
                    Select Waste Type <span className="text-red-400">*</span>
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {wasteTypes.map((type) => (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, wasteType: type.id }))}
                        className={`p-4 rounded-xl transition-all duration-300 text-center ${
                          formData.wasteType === type.id
                            ? `bg-gradient-to-r ${type.color} text-white shadow-lg scale-105`
                            : 'bg-white/10 text-gray-300 hover:bg-white/20'
                        }`}
                      >
                        <div className="text-3xl mb-2">{type.icon}</div>
                        <div className="text-sm font-semibold">{type.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Waste Image Upload */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-3">
                    Waste Image <span className="text-red-400">*</span>
                  </label>
                  <div className="flex items-center gap-6 flex-wrap">
                    <div 
                      className="relative w-40 h-40 rounded-xl bg-white/10 border-2 border-dashed border-white/30 flex items-center justify-center cursor-pointer hover:border-emerald-500 transition-all duration-300 overflow-hidden group"
                      onClick={() => fileInputRef.current.click()}
                    >
                      {formData.wasteImagePreview ? (
                        <img 
                          src={formData.wasteImagePreview} 
                          alt="Waste Preview" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center">
                          <span className="text-4xl">📷</span>
                          <p className="text-xs text-gray-400 mt-2">Click to upload</p>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                        <span className="text-white text-sm">Change</span>
                      </div>
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <div className="text-sm text-gray-400">
                      <p>Upload clear image of waste</p>
                      <p className="text-xs">Max size: 10MB (JPG, PNG)</p>
                      <p className="text-xs mt-1">Supported formats: JPEG, PNG, WebP</p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-2">
                    Description <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    className="w-full px-4 py-3 bg-white/10 border border-white/30 rounded-xl focus:outline-none focus:border-white/50 text-white placeholder-gray-400 transition-all"
                    placeholder="Describe the waste situation (e.g., quantity, smell, how long it's been there, etc.)"
                    required
                  ></textarea>
                  <p className="text-xs text-gray-400 mt-1">
                    {formData.description.length}/500 characters minimum 10
                  </p>
                </div>

                {/* Severity Level */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-3">
                    Severity Level
                  </label>
                  <div className="flex gap-4 flex-wrap">
                    {severityLevels.map((level) => (
                      <button
                        key={level.id}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, severity: level.id }))}
                        className={`px-4 py-2 rounded-lg transition-all duration-300 flex items-center gap-2 ${
                          formData.severity === level.id
                            ? 'bg-white/20 border border-white/50'
                            : 'bg-white/5 hover:bg-white/10'
                        }`}
                      >
                        <span className={`text-xl ${level.color}`}>{level.icon}</span>
                        <span className="text-gray-300">{level.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Anonymous Report */}
                <div>
                  <label className={`flex items-center cursor-pointer group ${isAnonymousMode ? 'opacity-70 pointer-events-none' : ''}`}>
                    <div className="relative">
                      <input
                        type="checkbox"
                        name="anonymous"
                        checked={formData.anonymous}
                        onChange={(e) => setFormData(prev => ({ ...prev, anonymous: e.target.checked }))}
                        className="sr-only peer"
                        disabled={isAnonymousMode}
                      />
                      <div className="w-5 h-5 border-2 border-gray-400 rounded-md peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-emerald-500 peer-checked:to-teal-500 transition-all"></div>
                      {formData.anonymous && (
                        <div className="absolute inset-0 flex items-center justify-center text-white text-xs">✓</div>
                      )}
                    </div>
                    <span className="ml-2 text-sm text-gray-300 group-hover:text-white transition">
                      {isAnonymousMode 
                        ? 'Reporting as Guest (Identity remains private)' 
                        : "Report anonymously (Your name won't be displayed)"}
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Step 2: Location */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-fade-in">
                {/* Location Detection */}
                <div>
                  <label className="block text-gray-300 font-semibold mb-3">
                    Waste Location <span className="text-red-400">*</span>
                  </label>
                  
                  <button
                    type="button"
                    onClick={getCurrentLocation}
                    disabled={locationLoading}
                    className="mb-4 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2"
                  >
                    {locationLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Detecting Location...
                      </>
                    ) : (
                      <>
                        <span>📍</span> Detect Current Location
                      </>
                    )}
                  </button>

                  {/* Map Preview */}
                  {formData.location.lat && formData.location.lng && (
                    <div className="mb-4 rounded-xl overflow-hidden border border-white/30">
                      <img
                        src={`https://maps.googleapis.com/maps/api/staticmap?center=${formData.location.lat},${formData.location.lng}&zoom=15&size=600x200&markers=color:red%7C${formData.location.lat},${formData.location.lng}&key=YOUR_GOOGLE_MAPS_API_KEY`}
                        alt="Location Map"
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/600x200?text=Map+Preview+Available+with+API+Key'
                        }}
                      />
                    </div>
                  )}

                  {/* Manual Location Entry */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-gray-400 text-sm mb-1">Latitude</label>
                      <input
                        type="text"
                        name="lat"
                        value={formData.location.lat || ''}
                        onChange={handleLocationChange}
                        className="w-full px-4 py-2 bg-white/10 border border-white/30 rounded-lg focus:outline-none focus:border-white/50 text-white"
                        placeholder="Enter latitude"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1">Longitude</label>
                      <input
                        type="text"
                        name="lng"
                        value={formData.location.lng || ''}
                        onChange={handleLocationChange}
                        className="w-full px-4 py-2 bg-white/10 border border-white/30 rounded-lg focus:outline-none focus:border-white/50 text-white"
                        placeholder="Enter longitude"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-1">Full Address</label>
                      <textarea
                        name="address"
                        value={formData.location.address}
                        onChange={handleLocationChange}
                        rows="2"
                        className="w-full px-4 py-2 bg-white/10 border border-white/30 rounded-lg focus:outline-none focus:border-white/50 text-white"
                        placeholder="Enter complete address"
                      ></textarea>
                    </div>
                  </div>
                </div>

                {/* Summary Card */}
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="text-white font-semibold mb-3">Report Summary</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Waste Type:</span>
                      <span className="text-white flex items-center gap-1">
                        {selectedWasteType?.icon} {selectedWasteType?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Severity:</span>
                      <span className="text-white">
                        {severityLevels.find(s => s.id === formData.severity)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Anonymous:</span>
                      <span className="text-white">{formData.anonymous ? 'Yes' : 'No'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Description:</span>
                      <span className="text-white truncate max-w-[200px]">{formData.description}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-4 mt-8">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="flex-1 py-3 bg-white/20 border border-white/30 text-white font-semibold rounded-xl hover:bg-white/30 transition-all duration-300"
                >
                  ← Back
                </button>
              )}
              {currentStep < 2 ? (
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
                      Submitting Report...
                    </>
                  ) : (
                    <>
                      <span>Submit Report</span>
                      <span>→</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.4s ease-out;
        }
      `}</style>
    </div>
  )
}

export default ReportWaste