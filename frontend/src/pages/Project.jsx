import React, { useEffect, useState, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';

let socket;

export default function Project({ useAuth }){
  const { id } = useParams();
  const { user } = useAuth();
  const [project,setProject]=useState(null);
  const [tasks,setTasks]=useState([]);
  const [title,setTitle]=useState('');
  const [description,setDescription]=useState('');
  const [statusFilter,setStatusFilter]=useState('');

  const load = useCallback(async()=>{
    const proj = await axios.get(`/projects/${id}`); setProject(proj.data);
    const qs = new URLSearchParams(); if(statusFilter) qs.set('status', statusFilter);
    const tasksRes = await axios.get(`/tasks/project/${id}?${qs.toString()}`);
    setTasks(tasksRes.data);
  },[id,statusFilter]);

  useEffect(()=>{ load(); },[load]);

  useEffect(()=>{
    if(!socket){
      socket = io(import.meta.env.VITE_API_SOCKET || 'http://localhost:4000');
    }
    socket.emit('joinProject', id);
    socket.on('taskCreated', task=>{ if(task.project===id) setTasks(t=>[...t,task]); });
    socket.on('taskStatusChanged', task=>{ if(task.project===id) setTasks(ts=> ts.map(t=> t._id===task._id? task : t)); });
  socket.on('taskDeleted', ({taskId})=> setTasks(ts=> ts.filter(t=> t._id!==taskId)));
    socket.on('taskCommentAdded', ({ taskId, comment })=> setTasks(ts=> ts.map(t=> t._id===taskId ? { ...t, comments:[...(t.comments||[]), comment] } : t)));
    return ()=>{
      socket.off('taskCreated');
      socket.off('taskStatusChanged');
      socket.off('taskDeleted');
      socket.off('taskCommentAdded');
    };
  },[id]);

  const createTask=async e=>{
    e.preventDefault();
    const res = await axios.post('/tasks', { project: id, title, description });
    setTitle(''); setDescription('');
    setTasks(t=>[...t,res.data]);
  };

  const updateStatus = async (task, status)=>{
    const res = await axios.put(`/tasks/${task._id}`, { status });
    setTasks(ts=> ts.map(t=> t._id===task._id ? res.data : t));
  };

  const statuses = ['todo','in_progress','done'];

  const onDragEnd = async (result)=>{
    if(!result.destination) return;
    const { source, destination, draggableId } = result;
    if(source.droppableId !== destination.droppableId){
      const task = tasks.find(t=> t._id===draggableId);
      if(task){
        await updateStatus(task, destination.droppableId);
      }
    }
  };

  return <div className="project-view">
    <h2>{project?.name}</h2>
    <div>
      <label>Status Filter: <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="">All</option>{statuses.map(s=> <option key={s} value={s}>{s}</option>)}</select></label>
    </div>
    <form onSubmit={createTask}>
      <input placeholder="Task title" value={title} onChange={e=>setTitle(e.target.value)} />
      <input placeholder="Description" value={description} onChange={e=>setDescription(e.target.value)} />
      <button>Create Task</button>
    </form>
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="kanban" style={{display:'flex', gap:'1rem'}}>
        {statuses.map(status=> {
          const colTasks = tasks.filter(t=> t.status===status);
          return <Droppable droppableId={status} key={status}>
            {(provided)=>(
              <div ref={provided.innerRef} {...provided.droppableProps} style={{flex:1, border:'1px solid #ccc', padding:'8px', minHeight:'200px'}}>
                <h4>{status}</h4>
                {colTasks.map((task,index)=> <Draggable draggableId={task._id} index={index} key={task._id}>
                  {(p)=>(
                    <div ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps} style={{border:'1px solid #999', margin:'4px', padding:'4px', background:'#fff', ...p.draggableProps.style}}>
                      <strong>{task.title}</strong>
                      <div>{task.description}</div>
                      <div style={{display:'flex', gap:'4px', flexWrap:'wrap'}}>
                        {statuses.filter(s=>s!==task.status).map(s=> <button key={s} onClick={()=>updateStatus(task,s)}>{s}</button>)}
                      </div>
                    </div>
                  )}
                </Draggable>)}
                {provided.placeholder}
              </div>
            )}
          </Droppable>;
        })}
      </div>
    </DragDropContext>
  </div>;
}
