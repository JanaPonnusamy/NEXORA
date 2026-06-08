import React, { useState } from "react";

import "../styles/auth.css";

import {
login,
saveSession
}
from "../services/authService";

export default function LoginPage(){

const [username, setUsername] = useState("");

const [password, setPassword] = useState("");

const [loading, setLoading] = useState(false);

const [error, setError] = useState("");

async function handleLogin(){

try{

setLoading(true);

setError("");

const loginResponse =
await login({

username,
password

});

if(!loginResponse.success){

setError("Invalid Login");

return;

}

const token =
loginResponse.data.token;

const user =
loginResponse.data.user;

const stores =
loginResponse.data.stores || [];

saveSession({

token,
user,
stores

});

window.location.href =
"/cycle.html";

}
catch(error){

console.error(error);

setError("Login Failed");

}
finally{

setLoading(false);

}

}

return(

<div className="auth-shell">

<div className="auth-left">

<div className="brand-title">
NEXORA
</div>

<div className="brand-subtitle">
Central Procurement Platform
</div>

<div className="brand-description">

<div>Cycle Management</div>
<div>Refresh Engine</div>
<div>Procurement Workspace</div>
<div>Supplier Intelligence</div>

</div>

</div>

<div className="auth-right">

<div className="login-card">

<div className="login-header">

<div className="login-title">
Login
</div>

<div className="login-subtitle">
Secure Access
</div>

</div>

{
error && (

<div className="error-box">
{error}
</div>

)
}

<div className="form-group">

<label>
Username
</label>

<input
type="text"
className="field"
value={username}
onChange={(e)=>
setUsername(e.target.value)
}
placeholder="Enter Username"
/>

</div>

<div className="form-group">

<label>
Password
</label>

<input
type="password"
className="field"
value={password}
onChange={(e)=>
setPassword(e.target.value)
}
placeholder="Enter Password"
/>

</div>

<button
className="login-btn"
onClick={handleLogin}
disabled={loading}
>

{
loading
? "Authenticating..."
: "Login"
}

</button>

</div>

</div>

</div>

);

}