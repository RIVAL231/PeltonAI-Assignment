import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

export default function Dashboard({ useAuth }){
  const { user, logout } = useAuth();
  const [projects,setProjects]=useState([]);
  const [name,setName]=useState('');
  const [description,setDescription]=useState('');
  const [inviteCode,setInviteCode]=useState('');
  useEffect(()=>{ (async()=>{ const res = await axios.get('/projects'); setProjects(res.data); })(); },[]);
  const createProject=async e=>{
    e.preventDefault();
    const res = await axios.post('/projects',{ name, description });
    setProjects(p=>[...p,res.data]);
    setName(''); setDescription('');
  };
  const joinProject=async e=>{
    e.preventDefault();
    const res = await axios.post('/projects/join',{ inviteCode });
    setProjects(p=> p.some(pr=>pr._id===res.data._id)? p : [...p,res.data]);
    setInviteCode('');
  };
  return <div className="dashboard">
    <header>
      <h2>Projects for {user.name}</h2>
      <button onClick={logout}>Logout</button>
    </header>
    <section>
      <h3>Create Project</h3>
      <form onSubmit={createProject}>
        <input placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
        <input placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
        <button>Create</button>
      </form>
    </section>
    <section>
      <h3>Join Project</h3>
      <form onSubmit={joinProject}>
        <input placeholder="Invite Code" value={inviteCode} onChange={e=>setInviteCode(e.target.value)} />
        <button>Join</button>
      </form>
    </section>
    <ul>
      {projects.map(p=> <li key={p._id}><Link to={`/projects/${p._id}`}>{p.name}</Link></li>)}
    </ul>
  </div>;
}
