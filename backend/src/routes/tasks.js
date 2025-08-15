import express from 'express';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import Task from '../models/Task.js';
import Project from '../models/Project.js';

const upload = multer({ dest: 'uploads/' });
const router = express.Router();

router.post('/', upload.array('attachments'), [ body('project').notEmpty(), body('title').notEmpty() ], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { project, title, description, assignee } = req.body;
  const proj = await Project.findById(project);
  if(!proj) return res.status(404).json({error:'Project not found'});
  const memberIds = [String(proj.owner), ...proj.members.map(m=>String(m))];
  if(!memberIds.includes(String(req.user._id))) return res.status(403).json({error:'Forbidden'});
  const task = await Task.create({ project, title, description, assignee, attachments: (req.files||[]).map(f=>({ filename:f.filename, path:f.path, mimetype:f.mimetype, size:f.size, originalname:f.originalname })) });
  req.app.get('io').to(`project:${project}`).emit('taskCreated', task);
  res.status(201).json(task);
});

router.get('/project/:projectId', async (req,res)=>{
  const { projectId } = req.params;
  const proj = await Project.findById(projectId);
  if(!proj) return res.status(404).json({error:'Project not found'});
  const memberIds = [String(proj.owner), ...proj.members.map(m=>String(m))];
  if(!memberIds.includes(String(req.user._id))) return res.status(403).json({error:'Forbidden'});
  const filter = { project: projectId };
  if(req.query.status) filter.status = req.query.status;
  if(req.query.assignee) filter.assignee = req.query.assignee;
  const tasks = await Task.find(filter);
  res.json(tasks);
});

router.put('/:id', upload.array('attachments'), async (req,res)=>{
  const task = await Task.findById(req.params.id);
  if(!task) return res.status(404).json({error:'Task not found'});
  const project = await Project.findById(task.project);
  const memberIds = [String(project.owner), ...project.members.map(m=>String(m))];
  if(!(String(task.assignee)===String(req.user._id) || String(project.owner)===String(req.user._id))) return res.status(403).json({error:'Forbidden'});
  const prevStatus = task.status;
  ['title','description','status','assignee'].forEach(f=>{ if(req.body[f]!==undefined) task[f]=req.body[f]; });
  if(req.files?.length){
    task.attachments.push(...req.files.map(f=>({ filename:f.filename, path:f.path, mimetype:f.mimetype, size:f.size, originalname:f.originalname })));
  }
  await task.save();
  if(prevStatus!==task.status) req.app.get('io').to(`project:${task.project}`).emit('taskStatusChanged', task);
  res.json(task);
});

router.post('/:id/comments', [ body('content').notEmpty() ], async (req,res)=>{
  const task = await Task.findById(req.params.id);
  if(!task) return res.status(404).json({error:'Task not found'});
  const project = await Project.findById(task.project);
  const memberIds = [String(project.owner), ...project.members.map(m=>String(m))];
  if(!memberIds.includes(String(req.user._id))) return res.status(403).json({error:'Forbidden'});
  task.comments.push({ author: req.user._id, content: req.body.content });
  await task.save();
  req.app.get('io').to(`project:${task.project}`).emit('taskCommentAdded', { taskId: task._id, comment: task.comments[task.comments.length-1] });
  res.status(201).json(task.comments[task.comments.length-1]);
});

router.delete('/:id', async (req,res)=>{
  const task = await Task.findById(req.params.id);
  if(!task) return res.status(404).json({error:'Task not found'});
  const project = await Project.findById(task.project);
  if(!(String(task.assignee)===String(req.user._id) || String(project.owner)===String(req.user._id))) return res.status(403).json({error:'Forbidden'});
  await task.deleteOne();
  req.app.get('io').to(`project:${task.project}`).emit('taskDeleted', { taskId: task._id });
  res.status(204).end();
});

export default router;
