import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const authMiddleware = async (req,res,next)=>{
  const auth = req.headers.authorization;
  if(!auth || !auth.startsWith('Bearer ')) return res.status(401).json({error:'Missing token'});
  try {
    const token = auth.substring(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret');
    const user = await User.findById(payload.sub).select('-passwordHash');
    if(!user) return res.status(401).json({error:'User not found'});
    req.user = user;
    next();
  } catch(e){
    return res.status(401).json({error:'Invalid token'});
  }
};

export const requireProjectOwner = (projectField='project')=> (req,res,next)=>{
  if(!req.project) return res.status(500).json({error:'Project not loaded'});
  if(String(req.project.owner) !== String(req.user._id)) return res.status(403).json({error:'Forbidden'});
  next();
};
