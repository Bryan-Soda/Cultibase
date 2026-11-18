import { useEffect, useState} from 'react'
import React from 'react'


const Test = () => {
    const[name, setName] = useState('');
    const[password, setPass] = useState('');
    const api = "http://127.0.0.1:5000"; //default api url


    const auth = async () =>{
        if(!name || !pass){
            console.error("Name and password are required")
            return;
        }

        try{
            const response = await fetch(`${api}/auth`, {
                method: "POST",
                headers:{"Content-Type":"application/json",},
                body: JSON.stringify({username: name, password: password})
            });
            const data = await response.json();

            if(!response.ok){
                console.error("ERROR", data);
                return;
            }
            console.log("SUCCESS", data);
        }
        catch(err){
            console.error("API_ERROR", err);
        }
    };

    return (
        <div>
            <label>Username:</label>
            <input value={name} onChange={e => setName(e.target.value)}/>
            <br/>
            <label>Password:</label>
            <input value={password} onChange={e => setPassword(e.target.value)}/>
            <button onClick={auth}>Login</button>
            <br/>
            <button onClick={auth}>Login</button>
        </div>
  )
}

export default Test