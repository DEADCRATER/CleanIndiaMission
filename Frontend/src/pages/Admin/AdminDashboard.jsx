import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import wasteService from '../../api/wasteService';
import storage from '../../utils/storage';
import Header from '../../components/common/Header';
import WasteHeatmap from '../../components/dashboard/WasteHeatmap';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [stats, setStats] = useState({
    totalReports: 0,
    pendingReports: 0,
    resolvedReports: 0,
    totalWorkers: 0,
    totalCitizens: 0
  });
  const [loading, setLoading] = useState(true);
  const user = storage.getUser();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const statsData = await wasteService.getAdminStats();
      const allReportsData = await wasteService.getAllReports();
      const allWorkersData = await wasteService.getAllWorkers();
      
      if (statsData.success) setStats(statsData.stats);
      if (allReportsData.success) setReports(allReportsData.reports);
      if (allWorkersData.success) setWorkers(allWorkersData.workers);
    } catch (error) {
      console.error("Dashboard error:", error);
      toast.error("Failed to load administration data");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      toast.info("Generating system report... 📊");
      await wasteService.exportReports();
      toast.success("Report downloaded successfully!");
    } catch (error) {
      toast.error("Failed to generate report");
    }
  };

  const handleManageWorkers = () => {
    navigate('/admin/manage-workers');
  };

  const dashboardStats = [
    { label: 'Total Volume', value: stats.totalReports, icon: '📈', color: 'from-blue-500 to-cyan-500' },
    { label: 'Pending Action', value: stats.pendingReports, icon: '🕒', color: 'from-orange-500 to-red-500' },
    { label: 'Active Force', value: stats.totalWorkers, icon: '💂', color: 'from-purple-500 to-pink-500' },
    { label: 'Success Rate', value: `${Math.round((stats.resolvedReports / (stats.totalReports || 1)) * 100)}%`, icon: '🌟', color: 'from-emerald-500 to-teal-500' },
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
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Administration: {user?.fullName || user?.name || 'Admin'}
            </h1>
            <p className="text-gray-400 mt-1">Global waste management and system health monitoring</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={handleGenerateReport}
              className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition text-sm font-medium"
            >
               Generate Report
            </button>
            <button 
              onClick={handleManageWorkers}
              className="px-4 py-2 bg-emerald-600 rounded-xl hover:shadow-lg transition text-sm font-medium"
            >
               Manage Workers
            </button>
          </div>
        </div>

        {/* Major Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {dashboardStats.map((stat, i) => (
            <div key={i} className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 rounded-3xl hover:border-white/20 transition-all group">
              <div className={`w-12 h-12 bg-gradient-to-br ${stat.color} rounded-2xl flex items-center justify-center text-2xl mb-4 shadow-lg group-hover:rotate-12 transition-transform`}>
                {stat.icon}
              </div>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-3xl font-bold mt-1 tracking-tight">{stat.value}</h3>
            </div>
          ))}
        </div>

        {/* Heatmap Visualization */}
        <div className="mb-8">
          <WasteHeatmap reports={reports} workers={workers} />
        </div>

        {/* Global Report List */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5">
            <h2 className="text-xl font-bold font-display">System-Wide Incident Log</h2>
            <div className="flex bg-gray-900/50 p-1 rounded-lg gap-2 text-xs">
              <button className="px-3 py-1 bg-white/10 rounded-md font-bold">All</button>
              <button className="px-3 py-1 hover:bg-white/5 rounded-md text-gray-400">Escalated</button>
              <button className="px-3 py-1 hover:bg-white/5 rounded-md text-gray-400">Emergency</button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-white/5 text-gray-400 text-[10px] uppercase font-bold tracking-widest">
                <tr>
                  <th className="px-6 py-4">Status & Type</th>
                  <th className="px-6 py-4">Reporter</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Assigned To</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-24 text-center text-gray-500">
                      <span className="text-6xl block mb-4">🏜️</span>
                      No reports in the system. Everything is pristine!
                    </td>
                  </tr>
                ) : (
                  reports.map((report) => (
                    <tr key={report._id} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-1">
                          <span className={`w-fit px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            report.status === 'resolved' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            report.status === 'pending' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                            'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                          }`}>
                            {report.status}
                          </span>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-lg">
                               {report.wasteType === 'plastic' ? '🥤' : report.wasteType === 'organic' ? '🍎' : '🗑️'}
                            </span>
                            <span className="capitalize font-medium text-sm">{report.wasteType}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                         <div className="text-sm">
                            <p className="font-bold">{report.reporter?.fullName || 'Anonymous'}</p>
                            <p className="text-xs text-gray-500">{report.reporter?.email || 'No Email'}</p>
                         </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex items-start gap-2 text-xs text-gray-300">
                          <span className="text-emerald-500">📍</span>
                          <p className="truncate max-w-xs">{report.location.address}</p>
                        </div>
                        <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-wider">{report.severity} Priority</p>
                      </td>
                      <td className="px-6 py-5">
                        {report.worker ? (
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-[10px] font-bold">
                              {report.worker.fullName[0]}
                            </div>
                            <span className="text-xs font-bold">{report.worker.fullName}</span>
                          </div>
                        ) : (
                          <button className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-1 rounded border border-orange-500/20 hover:bg-orange-500/20 transition">
                            Assign Personnel
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-5 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="p-2 hover:bg-white/10 rounded-lg transition" title="View Details">👁️</button>
                          <button className="p-2 hover:bg-red-500/20 rounded-lg transition text-red-400" title="Delete Report">🗑️</button>
                        </div>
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

export default AdminDashboard;
