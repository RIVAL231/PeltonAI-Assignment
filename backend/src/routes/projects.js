import express from 'express';
import { body, validationResult } from 'express-validator';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import crypto from 'crypto';

const router = express.Router();

router.param('projectId', async (req,res,next,id)=>{
  const project = await Project.findById(id);
  if(!project) return res.status(404).json({error:'Project not found'});
  if(!project.members.map(m=>String(m)).includes(String(project.owner))) project.members.push(project.owner);
  const isMember = project.owner.equals(req.user._id) || project.members.some(m=> String(m)===String(req.user._id));
  if(!isMember) return res.status(403).json({error:'Not a member'});
  req.project = project;
  next();
});

router.get('/', async (req,res)=>{
  const projects = await Project.find({ $or: [ { owner: req.user._id }, { members: req.user._id } ] });
  res.json(projects);
});

router.post('/', [ body('name').notEmpty() ], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { name, description, deadline } = req.body;
  const inviteCode = crypto.randomBytes(5).toString('hex');
  const project = await Project.create({ name, description, deadline, owner: req.user._id, members:[req.user._id], inviteCode });
  res.status(201).json(project);
});

router.post('/join', [ body('inviteCode').notEmpty() ], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { inviteCode } = req.body;
  const project = await Project.findOne({ inviteCode });
  if(!project) return res.status(404).json({error:'Invalid code'});
  if(!project.members.some(m=> String(m)===String(req.user._id))) {
    project.members.push(req.user._id);
    await project.save();
  }
  res.json(project);
});

router.get('/:projectId', (req,res)=>{
  res.json(req.project);
});

router.put('/:projectId', [ body('name').optional().notEmpty() ], async (req,res)=>{
  if(String(req.project.owner)!==String(req.user._id)) return res.status(403).json({error:'Forbidden'});
  Object.assign(req.project, req.body);
  await req.project.save();
  res.json(req.project);
});

router.delete('/:projectId', async (req,res)=>{
  if(String(req.project.owner)!==String(req.user._id)) return res.status(403).json({error:'Forbidden'});
  await Task.deleteMany({ project: req.project._id });
  await req.project.deleteOne();
  res.status(204).end();
});

export default router;
