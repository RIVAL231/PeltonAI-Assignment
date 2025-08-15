import dotenv from 'dotenv';
import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { Server as SocketIOServer } from 'socket.io';
import mongoose from 'mongoose';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import taskRoutes from './routes/tasks.js';
import { authMiddleware } from './middleware/auth.js';

dotenv.config();

export const createApp = () => {
  const app = express();
  const server = http.createServer(app);
  const io = new SocketIOServer(server, { cors: { origin: process.env.CORS_ORIGIN?.split(',') || '*'} });
  app.set('io', io);
  io.on('connection', socket => {
    socket.on('joinProject', projectId => socket.join(`project:${projectId}`));
  });
  app.use(cors());
  app.use(helmet());
  app.use(morgan('dev'));
  app.use(express.json());
  app.use('/uploads', express.static('uploads'));
  const swaggerSpec = swaggerJsdoc({
    definition: {
      openapi: '3.0.0',
      info: { title: 'Collaborative Project Tracker API', version: '0.1.0' },
      components: { securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } } },
      security: [{ bearerAuth: [] }]
    },
    apis: ['./src/routes/*.js', './src/models/*.js']
  });
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.use('/api/auth', authRoutes);
  app.use('/api/projects', authMiddleware, projectRoutes);
  app.use('/api/tasks', authMiddleware, taskRoutes);
  app.get('/api/health', (req,res)=>res.json({status:'ok'}));
  return { app, server };
};

const { app, server } = createApp();
export default app;

// Only auto-connect & listen outside tests
if(process.env.NODE_ENV !== 'test'){
  const PORT = process.env.PORT || 4000;
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/collab_tracker';
  mongoose.connect(MONGO_URI).then(()=>{
    server.listen(PORT, ()=> console.log(`Backend listening on ${PORT}`));
  }).catch(e=>{
    console.error('Mongo connection error', e);
    process.exit(1);
  });
}
