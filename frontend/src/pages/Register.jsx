import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Register({ useAuth }){
  const { setAuth } = useAuth();
  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [error,setError]=useState(null);
  const navigate = useNavigate();
  const submit=async e=>{
    e.preventDefault();
    try {
      const res = await axios.post('/auth/register',{name,email,password});
      setAuth(res.data.token, res.data.user);
      navigate('/');
    } catch(err){ setError(err.response?.data?.error || 'Registration failed'); }
  };
  return <div className="auth-container">
    <h1>Register</h1>
    <form onSubmit={submit}>
      <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
      <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      {error && <div className="error">{error}</div>}
      <button>Create Account</button>
    </form>
    <p>Have an account? <Link to="/login">Login</Link></p>
  </div>;
}
