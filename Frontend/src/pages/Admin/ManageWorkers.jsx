import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import authService from '../../api/authService';
import Header from '../../components/common/Header';

const ManageWorkers = () => {
  const navigate = useNavigate();
  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showOnboardForm, setShowOnboardForm] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: 'password123', // Default easy password
    city: '',
    pincode: ''
  });

  useEffect(() => {
    fetchWorkers();
  }, []);

  const fetchWorkers = async () => {
    try {
      const data = await authService.getWorkers();
      if (data.success) {
        setWorkers(data.workers);
      }
    } catch (error) {
      toast.error("Failed to fetch workers");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleOnboard = async (e) => {
    e.preventDefault();
    try {
      const data = await authService.onboardWorker(formData);
      if (data.success) {
        toast.success("Worker onboarded successfully! 🔧");
        setShowOnboardForm(false);
        setFormData({ fullName: '', email: '', phone: '', password: 'password123', city: '', pincode: '' });
        fetchWorkers();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Onboarding failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <Header />
      <ToastContainer theme="dark" />
      
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Manage Workforce
            </h1>
            <p className="text-gray-400 mt-1">Onboard and oversee field personnel</p>
          </div>
          <button 
            onClick={() => setShowOnboardForm(!showOnboardForm)}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold shadow-lg transition-all"
          >
            {showOnboardForm ? 'Close Form' : '+ Onboard Worker'}
          </button>
        </div>

        {showOnboardForm && (
          <div className="mb-12 bg-white/5 backdrop-blur-xl border border-emerald-500/20 rounded-3xl p-8 animate-fade-in-up">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span className="p-2 bg-emerald-500/20 rounded-lg text-emerald-400">🔧</span>
              Worker Details
            </h2>
            <form onSubmit={handleOnboard} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Full Name</label>
                <input 
                  type="text" name="fullName" value={formData.fullName} onChange={handleInputChange} required
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition"
                  placeholder="e.g. Rahul Sharma"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Email Address</label>
                <input 
                  type="email" name="email" value={formData.email} onChange={handleInputChange} required
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition"
                  placeholder="worker@ecoclean.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Phone Number</label>
                <input 
                  type="text" name="phone" value={formData.phone} onChange={handleInputChange} required
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition"
                  placeholder="9876543210"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">City</label>
                <input 
                  type="text" name="city" value={formData.city} onChange={handleInputChange} required
                  className="w-full bg-white/10 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition"
                  placeholder="e.g. Mumbai"
                />
              </div>
              <div className="md:col-span-2 flex justify-end">
                <button type="submit" className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold shadow-xl transition-all">
                  Complete Onboarding
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/5 text-gray-400 text-[10px] uppercase font-bold tracking-widest">
                <tr>
                  <th className="px-6 py-4">Worker Info</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Contact</th>
                  <th className="px-6 py-4">Joined On</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {workers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500 italic">
                      No workers onboarded yet.
                    </td>
                  </tr>
                ) : (
                  workers.map((worker) => (
                    <tr key={worker._id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center font-bold">
                            {worker.fullName[0]}
                          </div>
                          <div>
                            <p className="font-bold">{worker.fullName}</p>
                            <p className="text-xs text-gray-500">{worker.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <p className="text-sm font-medium">{worker.city}</p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-widest">{worker.pincode || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-300">
                        {worker.phone}
                      </td>
                      <td className="px-6 py-5 text-xs text-gray-400">
                        {new Date(worker.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <button className="p-2 hover:bg-red-500/20 text-red-500 rounded-lg transition opacity-0 group-hover:opacity-100">
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageWorkers;
