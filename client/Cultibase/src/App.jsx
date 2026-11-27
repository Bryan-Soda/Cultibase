// Imports:
import { BrowserRouter as Router } from 'react-router-dom';
import { Routes } from 'react-router-dom';
import { Route } from 'react-router-dom';

// Pages:
import Login from './pages/Login'
import ManagerDB from './pages/ManagerDashboard'

const App = () => {
  return (
    <Routes>
      <Route path='/' element = {<Login/>} />

      <Route path="/manager" element = {<ManagerDB/>}>
      {/* This structure allows for further sub-routes if needed */}
      </Route>

    </Routes>
    
  )
}

export default App