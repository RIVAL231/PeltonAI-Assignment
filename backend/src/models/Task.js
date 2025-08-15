import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true }
}, { timestamps: true });

const AttachmentSchema = new mongoose.Schema({
  filename: String,
  path: String,
  mimetype: String,
  size: Number,
  originalname: String
}, { timestamps: true });

const TaskSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  title: { type: String, required: true },
  description: String,
  status: { type: String, enum: ['todo','in_progress','done'], default: 'todo', index: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  attachments: [AttachmentSchema],
  comments: [CommentSchema]
}, { timestamps: true });

export default mongoose.model('Task', TaskSchema);
