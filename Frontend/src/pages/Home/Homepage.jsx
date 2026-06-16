import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const Homepage = () => {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeTestimonial, setActiveTestimonial] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', handleScroll)
    
    // Auto rotate testimonials
    const interval = setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % 3)
    }, 5000)
    
    return () => {
      window.removeEventListener('scroll', handleScroll)
      clearInterval(interval)
    }
  }, [])

  const stats = [
    { icon: "🗑️", value: "12,500+", label: "Tons Collected", suffix: "tons", color: "from-emerald-500 to-teal-500" },
    { icon: "👥", value: "3,450+", label: "Active Users", suffix: "users", color: "from-blue-500 to-cyan-500" },
    { icon: "🏙️", value: "178+", label: "Clean Cities", suffix: "cities", color: "from-purple-500 to-indigo-500" },
    { icon: "🌳", value: "892+", label: "Trees Saved", suffix: "trees", color: "from-orange-500 to-red-500" }
  ]

  const features = [
    { icon: "📍", title: "Report Waste", desc: "Upload photo with location - cleaned within 24 hours", gradient: "from-emerald-500 to-teal-500", delay: 0 },
    { icon: "🤖", title: "AI Detection", desc: "Smart AI identifies waste type & recycling method", gradient: "from-blue-500 to-cyan-500", delay: 100 },
    { icon: "🚛", title: "Smart Pickup", desc: "Schedule pickup & track collector in real-time", gradient: "from-purple-500 to-indigo-500", delay: 200 },
    { icon: "🏆", title: "Earn Rewards", desc: "Get points, badges & become top contributor", gradient: "from-yellow-500 to-orange-500", delay: 300 }
  ]

  const testimonials = [
    { name: "Rajesh Kumar", role: "Daily User", text: "Reported 45 waste spots - my colony is now the cleanest!", rating: 5, icon: "👨", location: "Mumbai" },
    { name: "Priya Sharma", role: "Eco Warrior", text: "The AI detection is super accurate. Love the gamification!", rating: 5, icon: "👩", location: "Delhi" },
    { name: "Amit Patel", role: "Volunteer", text: "Best waste management platform. Made our city cleaner!", rating: 5, icon: "👨", location: "Bangalore" }
  ]

  const blogPosts = [
    { title: "10 Ways to Reduce Plastic Waste", date: "Mar 15, 2024", readTime: "5 min read", icon: "♻️" },
    { title: "How AI is Helping Clean Cities", date: "Mar 10, 2024", readTime: "4 min read", icon: "🤖" },
    { title: "Top 5 Recycling Tips", date: "Mar 5, 2024", readTime: "3 min read", icon: "💚" }
  ]

  return (
    <div className="min-h-screen bg-white">
      
      {/* Navbar */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        scrolled ? 'bg-white/95 backdrop-blur-md shadow-2xl' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="relative">
                <span className="text-4xl group-hover:rotate-12 transition-transform duration-300">♻️</span>
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                EcoClean
              </span>
            </Link>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              {['Home', 'Features', 'Impact', 'Blog', 'Contact'].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="text-gray-700 hover:text-emerald-600 transition-all duration-300 font-medium relative group"
                >
                  {item}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-emerald-600 to-teal-600 group-hover:w-full transition-all duration-300"></span>
                </a>
              ))}
            </div>
            
            {/* Buttons */}
            <div className="hidden md:flex items-center space-x-4">
              <Link to="/login" className="px-5 py-2.5 text-emerald-600 font-semibold hover:bg-emerald-50 rounded-xl transition-all duration-300 relative group">
                Login
                <span className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-emerald-600 group-hover:w-1/2 transition-all duration-300"></span>
              </Link>
              <Link to="/register" className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-300 relative overflow-hidden group">
                <span className="relative z-10">Sign Up Free</span>
                <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-all duration-300"></span>
              </Link>
            </div>

            {/* Mobile menu button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition"
            >
              <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`md:hidden bg-white shadow-lg transition-all duration-300 overflow-hidden ${
          mobileMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}>
          <div className="px-4 py-4 space-y-3">
            {['Home', 'Features', 'Impact', 'Blog', 'Contact'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="block text-gray-700 hover:text-emerald-600 py-2 transition">
                {item}
              </a>
            ))}
            <Link to="/login" className="block text-emerald-600 font-semibold py-2">Login</Link>
            <Link to="/register" className="block bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-2 rounded-lg text-center">
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden pt-28 pb-24 px-4">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-white to-teal-50 -z-10"></div>
        <div className="absolute top-20 right-10 w-96 h-96 bg-emerald-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full filter blur-[100px] opacity-10 animate-pulse"></div>
        
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-fade-in-up">
              <div className="inline-flex items-center px-4 py-2 bg-emerald-100 rounded-full animate-pulse">
                <span className="relative flex h-3 w-3 mr-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                <span className="text-emerald-700 text-sm font-semibold">✨ AI-Powered Waste Management</span>
              </div>
              
              <h1 className="text-5xl md:text-7xl font-bold leading-tight">
                Make Your City
                <span className="block bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent relative">
                  Clean & Green
                  <svg className="absolute -bottom-4 left-0 w-full" height="4" viewBox="0 0 200 4" xmlns="http://www.w3.org/2000/svg">
                    <path d="M0 2 L200 2" stroke="url(#gradient)" strokeWidth="2" strokeDasharray="5 5"/>
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#059669"/>
                        <stop offset="100%" stopColor="#0d9488"/>
                      </linearGradient>
                    </defs>
                  </svg>
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 leading-relaxed">
                Join <span className="font-bold text-emerald-600">3,000+ citizens</span> transforming their neighborhoods. 
                Report waste, earn rewards, and track cleaning progress in real-time.
              </p>
              
              <div className="flex flex-wrap gap-4">
                <Link to="/register" className="group relative px-8 py-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 flex items-center gap-2 overflow-hidden">
                  <span className="relative z-10">Start Reporting</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                  <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-all duration-300"></span>
                </Link>
                <Link to="/report-waste?mode=anonymous" className="px-8 py-4 border-2 border-emerald-600 text-emerald-600 font-semibold rounded-xl hover:bg-emerald-50 hover:scale-105 transition-all duration-300 flex items-center gap-2 group">
                  <span className="text-xl">🕵️</span>
                  <span>Report Anonymously</span>
                  <span className="group-hover:translate-x-1 transition text-emerald-400">→</span>
                </Link>
              </div>
              
              {/* Trust Badges */}
              <div className="flex items-center gap-6 pt-4">
                <div className="flex -space-x-3">
                  {[1,2,3,4].map((i) => (
                    <img key={i} 
                      src={`https://randomuser.me/api/portraits/${i%2===0?'women':'men'}/${i}.jpg`}
                      className="w-10 h-10 rounded-full border-2 border-white shadow-md hover:scale-110 transition-transform duration-300 cursor-pointer"
                      alt="user"
                    />
                  ))}
                  <div className="w-10 h-10 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center text-xs font-bold text-emerald-600">
                    +1k
                  </div>
                </div>
                <div>
                  <div className="flex text-yellow-400 text-lg">★★★★★</div>
                  <p className="text-sm text-gray-600 font-medium">Trusted by 3,000+ citizens</p>
                </div>
              </div>
            </div>
            
            {/* Right Image */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full blur-3xl opacity-30 group-hover:opacity-50 transition duration-700"></div>
              <div className="relative rounded-2xl shadow-2xl overflow-hidden">
                <img 
                  src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=600&h=400&fit=crop"
                  alt="Clean City"
                  className="w-full group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition duration-300"></div>
              </div>
              {/* Floating Cards */}
              <div className="absolute -top-6 -right-6 bg-white rounded-xl shadow-xl p-3 flex items-center gap-2 animate-bounce">
                <div className="bg-emerald-100 p-1.5 rounded-full">
                  <span className="text-xl">✅</span>
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">24hr Response</p>
                  <p className="text-xs text-gray-500">Guaranteed</p>
                </div>
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-3 flex items-center gap-2 animate-bounce delay-300">
                <div className="bg-blue-100 p-1.5 rounded-full">
                  <span className="text-xl">🤖</span>
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">AI Powered</p>
                  <p className="text-xs text-gray-500">Smart Detection</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section id="impact" className="py-20 bg-white relative">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Our Impact in
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent"> Numbers</span>
            </h2>
            <p className="text-xl text-gray-600">Making real difference in communities</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="text-center group">
                <div className="relative inline-block mb-4">
                  <div className={`w-20 h-20 mx-auto bg-gradient-to-r ${stat.color} rounded-2xl flex items-center justify-center text-4xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {stat.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full animate-ping"></div>
                </div>
                <div className="text-3xl md:text-4xl font-bold text-gray-800 mb-1 group-hover:text-emerald-600 transition">
                  {stat.value}
                </div>
                <div className="text-gray-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Smart Features for
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent"> Smart Cities</span>
            </h2>
            <p className="text-xl text-gray-600">
              Everything you need to keep your neighborhood clean and green
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} 
                className="group bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 cursor-pointer relative overflow-hidden"
                style={{ animationDelay: `${feature.delay}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>
                <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-800 group-hover:text-emerald-600 transition">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                <div className="mt-4 opacity-0 group-hover:opacity-100 transition">
                  <span className="text-emerald-600 text-sm font-semibold flex items-center gap-1">
                    Learn more 
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gradient-to-br from-emerald-600 to-teal-600 text-white relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-black/10 rounded-full blur-3xl"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-emerald-100">Simple 4-step process to clean your city</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", icon: "📸", title: "Report", desc: "Click photo & share location", color: "bg-yellow-400" },
              { step: "02", icon: "👨‍💼", title: "Verify", desc: "Admin assigns cleaning team", color: "bg-blue-400" },
              { step: "03", icon: "🚛", title: "Clean", desc: "Team collects & disposes waste", color: "bg-green-400" },
              { step: "04", icon: "🏆", title: "Reward", desc: "You earn points & badges", color: "bg-orange-400" }
            ].map((step, idx) => (
              <div key={idx} className="text-center group">
                <div className="relative inline-block mb-6">
                  <div className="w-28 h-28 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-5xl group-hover:scale-110 transition-transform duration-300 mx-auto shadow-xl">
                    {step.icon}
                  </div>
                  <div className={`absolute -top-3 -right-3 w-10 h-10 ${step.color} rounded-full flex items-center justify-center text-black font-bold text-sm shadow-lg animate-pulse`}>
                    {step.step}
                  </div>
                </div>
                <h3 className="text-2xl font-bold mb-2">{step.title}</h3>
                <p className="text-emerald-100">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Connecting Lines */}
          <div className="hidden md:block relative mt-8">
            <div className="absolute top-1/2 left-[12%] w-[22%] h-0.5 bg-white/30"></div>
            <div className="absolute top-1/2 left-[38%] w-[22%] h-0.5 bg-white/30"></div>
            <div className="absolute top-1/2 left-[64%] w-[22%] h-0.5 bg-white/30"></div>
          </div>
        </div>
      </section>

      {/* Testimonials Section with Auto Slide */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">What Our Users Say 💬</h2>
            <p className="text-xl text-gray-600">Join thousands of satisfied citizens</p>
          </div>
          
          <div className="relative max-w-4xl mx-auto">
            <div className="overflow-hidden">
              <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${activeTestimonial * 100}%)` }}>
                {testimonials.map((testimonial, idx) => (
                  <div key={idx} className="w-full flex-shrink-0 px-4">
                    <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-8 shadow-xl">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="w-16 h-16 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full flex items-center justify-center text-3xl shadow-lg">
                          {testimonial.icon}
                        </div>
                        <div>
                          <h3 className="font-bold text-xl">{testimonial.name}</h3>
                          <p className="text-gray-500">{testimonial.role}</p>
                          <p className="text-xs text-emerald-600">{testimonial.location}</p>
                        </div>
                      </div>
                      <div className="flex text-yellow-400 text-lg mb-4">★★★★★</div>
                      <p className="text-gray-600 text-lg italic leading-relaxed">"{testimonial.text}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Dots */}
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveTestimonial(idx)}
                  className={`transition-all duration-300 ${
                    activeTestimonial === idx 
                      ? 'w-8 h-2 bg-emerald-600 rounded-full' 
                      : 'w-2 h-2 bg-gray-300 rounded-full hover:bg-gray-400'
                  }`}
                ></button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Blog Section */}
      <section id="blog" className="py-20 bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Latest from
              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent"> Our Blog</span>
            </h2>
            <p className="text-xl text-gray-600">Tips and insights for a cleaner city</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {blogPosts.map((post, idx) => (
              <div key={idx} className="group bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer">
                <div className="text-5xl mb-4">{post.icon}</div>
                <h3 className="text-xl font-bold mb-2 group-hover:text-emerald-600 transition">{post.title}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <span>{post.date}</span>
                  <span>•</span>
                  <span>{post.readTime}</span>
                </div>
                <p className="text-gray-600 mb-4">Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                <button className="text-emerald-600 font-semibold flex items-center gap-1 group-hover:gap-2 transition">
                  Read More 
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-emerald-600 to-teal-600 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-12 border border-white/20">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 text-white">Ready to Make a Difference? 🌍</h2>
            <p className="text-xl text-emerald-100 mb-8">
              Join thousands of citizens already cleaning their neighborhoods
            </p>
            <Link to="/register" className="inline-flex items-center px-8 py-4 bg-white text-emerald-600 font-semibold rounded-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 text-lg group">
              Get Started Now
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-3xl">♻️</span>
                <span className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
                  EcoClean
                </span>
              </div>
              <p className="text-gray-400">Making cities cleaner, one report at a time.</p>
              <div className="flex gap-4 mt-4">
                <a href="#" className="text-gray-400 hover:text-white transition">📘</a>
                <a href="#" className="text-gray-400 hover:text-white transition">🐦</a>
                <a href="#" className="text-gray-400 hover:text-white transition">📷</a>
                <a href="#" className="text-gray-400 hover:text-white transition">💼</a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/about" className="hover:text-emerald-400 transition">About Us</Link></li>
                <li><Link to="/contact" className="hover:text-emerald-400 transition">Contact</Link></li>
                <li><Link to="/blog" className="hover:text-emerald-400 transition">Blog</Link></li>
                <li><Link to="/careers" className="hover:text-emerald-400 transition">Careers</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/faq" className="hover:text-emerald-400 transition">FAQ</Link></li>
                <li><Link to="/privacy" className="hover:text-emerald-400 transition">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-emerald-400 transition">Terms of Use</Link></li>
                <li><Link to="/help" className="hover:text-emerald-400 transition">Help Center</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Newsletter</h4>
              <p className="text-gray-400 text-sm mb-3">Subscribe for updates</p>
              <div className="flex">
                <input type="email" placeholder="Your email" className="px-4 py-2 rounded-l-lg text-gray-900 w-full focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <button className="bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 rounded-r-lg hover:opacity-80 transition">
                  →
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
            <p>&copy; 2024 EcoClean. Making India Cleaner. All rights reserved.</p>
          </div>
        </div>
      </footer>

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
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }
      `}</style>
    </div>
  )
}

export default Homepage
