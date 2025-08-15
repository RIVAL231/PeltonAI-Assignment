import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Login({ useAuth }){
  const { setAuth } = useAuth();
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState(null);
  const navigate = useNavigate();
  const submit=async e=>{
    e.preventDefault();
    try {
      const res = await axios.post('/auth/login',{email,password});
      setAuth(res.data.token, res.data.user);
      navigate('/');
    } catch(err){ setError(err.response?.data?.error || 'Login failed'); }
  };
  return <div className="auth-container">
    <h1>Login</h1>
    <form onSubmit={submit}>
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      {error && <div className="error">{error}</div>}
      <button>Login</button>
    </form>
    <p>Need an account? <Link to="/register">Register</Link></p>
  </div>;
}
