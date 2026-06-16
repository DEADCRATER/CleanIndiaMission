import { Routes, Route } from 'react-router-dom'
import Homepage from './pages/Home/Homepage'
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import ReportWaste from './pages/ReportWaste/ReportWaste'
import UserDashboard from './pages/User/UserDashboard'
import WorkerDashboard from './pages/Worker/WorkerDashboard'
import AdminDashboard from './pages/Admin/AdminDashboard'
import ManageWorkers from './pages/Admin/ManageWorkers'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Homepage />} />
      <Route path="/login" element={<Login/>} />
      <Route path="/register" element={<Register/>} />
       <Route path="/report-waste" element={<ReportWaste/>} />
       <Route path="/user-dashboard" element={<UserDashboard/>} />
       <Route path="/worker-dashboard" element={<WorkerDashboard/>} />
       <Route path="/admin-dashboard" element={<AdminDashboard/>} />
       <Route path="/admin/manage-workers" element={<ManageWorkers/>} />
    </Routes>
  )
}

export default App