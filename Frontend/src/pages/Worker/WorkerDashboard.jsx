import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import wasteService from '../../api/wasteService';
import storage from '../../utils/storage';
import Header from '../../components/common/Header';

const WorkerDashboard = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = storage.getUser();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const data = await wasteService.getWorkerJobs();
      if (data.success) {
        setJobs(data.jobs);
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Failed to load assigned jobs");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const data = await wasteService.updateReportStatus(id, status);
      if (data.success) {
        toast.success(`Job marked as ${status}!`);
        fetchJobs(); // Refresh jobs
      }
    } catch (error) {
      console.error("Error updating job:", error);
      toast.error("Failed to update job status");
    }
  };

  const stats = [
    { label: 'Assigned Jobs', value: jobs.length, icon: '📋', color: 'from-blue-500 to-cyan-500' },
    { label: 'Resolved Today', value: jobs.filter(j => j.status === 'resolved' && new Date(j.updatedAt).toDateString() === new Date().toDateString()).length, icon: '✅', color: 'from-emerald-500 to-teal-500' },
    { label: 'In Progress', value: jobs.filter(j => j.status === 'in-progress').length, icon: '🏗️', color: 'from-orange-500 to-red-500' },
    { label: 'Total Earnings', value: `₹${jobs.filter(j => j.status === 'resolved').length * 200}`, icon: '💰', color: 'from-purple-500 to-pink-500' },
  ];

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
        <div className="mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Worker Panel: {user?.fullName || user?.name || 'Worker'}
          </h1>
          <p className="text-gray-400 mt-1">Manage your cleaning tasks and earnings</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-2xl hover:border-white/20 transition-all">
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-xl flex items-center justify-center text-2xl mb-4 shadow-lg`}>
                {stat.icon}
              </div>
              <p className="text-gray-400 text-sm font-medium">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
            </div>
          ))}
        </div>

        {/* Task List Section */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-xl font-bold">Assigned Tasks</h2>
            <div className="flex gap-2">
              <span className="bg-blue-500/20 text-blue-400 text-xs px-2 py-1 rounded">Near Me</span>
              <span className="bg-orange-500/20 text-orange-400 text-xs px-2 py-1 rounded">Urgent</span>
            </div>
          </div>
          
          <div className="p-6 grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {jobs.length === 0 ? (
              <div className="col-span-full py-12 text-center text-gray-500">
                <span className="text-4xl block mb-2">🌴</span>
                No tasks assigned to you currently. Take a break!
              </div>
            ) : (
              jobs.map((job) => (
                <div key={job._id} className="bg-white/5 border border-white/10 rounded-2xl p-5 hover:bg-white/10 transition group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">
                         {job.wasteType === 'plastic' ? '🥤' : job.wasteType === 'organic' ? '🍎' : '🗑️'}
                      </span>
                      <div>
                        <h4 className="font-bold capitalize">{job.wasteType}</h4>
                        <p className="text-[10px] text-gray-500 uppercase tracking-wider">{job.severity} severity</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      job.status === 'resolved' ? 'bg-emerald-500/20 text-emerald-400' :
                      job.status === 'in-progress' ? 'bg-blue-500/20 text-blue-400' :
                      'bg-orange-500/20 text-orange-400'
                    }`}>
                      {job.status}
                    </span>
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-start gap-2 text-sm text-gray-400">
                      <span className="text-emerald-400">📍</span>
                      <p className="truncate line-clamp-2" title={job.location.address}>{job.location.address}</p>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <span>👤</span>
                      <span>Reporter: {job.reporter?.fullName}</span>
                    </div>
                    <p className="text-xs text-gray-400 italic bg-white/5 p-2 rounded-lg">"{job.description}"</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3 mt-auto">
                    {job.status === 'assigned' && (
                      <button 
                        onClick={() => updateStatus(job._id, 'in-progress')}
                        className="py-2 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl transition"
                      >
                        Start Work
                      </button>
                    )}
                    {(job.status === 'assigned' || job.status === 'in-progress') && (
                      <button 
                        onClick={() => updateStatus(job._id, 'resolved')}
                        className={`py-2 border-2 border-emerald-500 text-emerald-500 hover:bg-emerald-500 hover:text-white text-xs font-bold rounded-xl transition ${job.status === 'assigned' ? 'col-span-1' : 'col-span-2'}`}
                      >
                        Resolve
                      </button>
                    )}
                    {job.status === 'resolved' && (
                      <div className="col-span-2 py-2 bg-emerald-500/10 text-emerald-400 text-center text-xs font-bold rounded-xl border border-emerald-500/20">
                        ✅ Task Completed
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerDashboard;
