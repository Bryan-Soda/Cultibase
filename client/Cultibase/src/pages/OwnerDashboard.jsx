import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

const ManagerDashboard = () => {
    const API = "http://127.0.0.1:5000"; //default api url
    const userId = localStorage.getItem("userId")
    const fullName = localStorage.getItem("fullName")
    
    const [ranch, setRanch] = useState({})

    const getRanch = async () =>{
        try{
            const response = await fetch(`${API}/ranch/${userId}`);
            const data = await response.json();
            console.log(data)
            if (response.ok) setRanch(data);
        }
        catch(err){
            console.error("API ERROR", err)
        }
    }

return (
    <div>Welcome {fullName}</div>
  )
}

export default ManagerDashboard