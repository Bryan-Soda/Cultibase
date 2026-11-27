import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const[email, setEmail] = useState('');
    const[password, setPassword] = useState('');
    const API = "http://127.0.0.1:5000"; //default api url

    const navigate = useNavigate();


    const auth = async () =>{
        if(!email || !password){
            console.error("Name and password are required")
            return;
        }

        try{
            const response = await fetch(`${API}/auth`, {
                method: "POST",
                headers:{"Content-Type":"application/json",},
                body: JSON.stringify({email: email, password: password})
            });
            const data = await response.json();

            if(!response.ok){
                console.error("ERROR", data);
                return;
            }
            console.log("SUCCESS", data);

            localStorage.setItem("userId", data.id);
            localStorage.setItem("role", data.role);
            localStorage.setItem("fullName", data.full_name);

            if (data.role === "Manager"){
                navigate("/manager")
            }
            
        }
        catch(err){
            console.error("API_ERROR", err);
        }
    };

    return (
        <div>
            <label>Email:</label>
            <input value={email} onChange={e => setEmail(e.target.value)}/>
            <br/>
            <label>Password:</label>
            <input value={password} onChange={e => setPassword(e.target.value)}/>
            <br/>
            <button onClick={auth}>Login</button>
        </div>
  )
}

export default Login