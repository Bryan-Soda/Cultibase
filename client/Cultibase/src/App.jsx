// Imports:
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Pages:
import Login from './pages/Login'
import OwnerDB from './pages/OwnerDashboard'

const App = () => {
  const userRole = localStorage.getItem("role");
  return (
    <Routes>
      <Route path='/' element = {<Login/>} />

      <Route path="/owner" element = { userRole === "Owner" ? (<OwnerDB/>):(<Navigate to='/'/>)}>
      {/* This structure allows for further sub-routes if needed */}
      </Route>

    </Routes>
    
  )
}

export default App