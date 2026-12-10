// Imports:
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Pages:
import Login from './pages/Login'
import OwnerDB from './pages/OwnerDashboard'
import DashboardTest from './pages/DashboardTest'
import AdminDashboard from './pages/AdminDashboard'

const App = () => {
  const userRole = localStorage.getItem("role");
  return (
    <Routes>
      <Route path='/' element = {<Login/>} />
      <Route path='/dashboard-test' element={<DashboardTest/>} />
      <Route path='/admin' element={<AdminDashboard/>} />

      <Route path="/owner" element = { userRole === "Owner" ? (<OwnerDB/>):(<Navigate to='/'/>)}>
      {/* This structure allows for further sub-routes if needed */}
      </Route>

    </Routes>
    
  )
}

export default App