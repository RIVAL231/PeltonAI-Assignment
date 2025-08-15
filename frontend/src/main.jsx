import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import create from 'zustand';
import axios from 'axios';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Project from './pages/Project.jsx';

axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const useAuth = create(set=>({
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user')||'null'),
  setAuth: (token,user)=>{ localStorage.setItem('token',token); localStorage.setItem('user',JSON.stringify(user)); set({token,user}); },
  logout: ()=>{ localStorage.removeItem('token'); localStorage.removeItem('user'); set({token:null,user:null}); }
}));

axios.interceptors.request.use(config=>{
  const { token } = useAuth.getState();
  if(token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

function PrivateRoute({children}){
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

const App = ()=> (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login useAuth={useAuth} />} />
      <Route path="/register" element={<Register useAuth={useAuth} />} />
      <Route path="/" element={<PrivateRoute><Dashboard useAuth={useAuth} /></PrivateRoute>} />
      <Route path="/projects/:id" element={<PrivateRoute><Project useAuth={useAuth} /></PrivateRoute>} />
    </Routes>
  </BrowserRouter>
);

createRoot(document.getElementById('root')).render(<App />);
