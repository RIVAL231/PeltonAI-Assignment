import express from 'express';
import { body, validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

router.post('/register', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({min:6})
], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if(existing) return res.status(409).json({error:'Email already in use'});
  const passwordHash = await User.hashPassword(password);
  const user = await User.create({ name, email, passwordHash });
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
  res.status(201).json({ token, user: { _id: user._id, name: user.name, email: user.email } });
});

router.post('/login', [ body('email').isEmail(), body('password').notEmpty() ], async (req,res)=>{
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if(!user) return res.status(401).json({error: 'Invalid credentials'});
  const valid = await user.comparePassword(password);
  if(!valid) return res.status(401).json({error: 'Invalid credentials'});
  const token = jwt.sign({ sub: user._id }, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });
  res.json({ token, user: { _id: user._id, name: user.name, email: user.email } });
});

export default router;
