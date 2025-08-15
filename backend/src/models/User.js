import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });

UserSchema.methods.comparePassword = function(password){
  return bcrypt.compare(password, this.passwordHash);
};

UserSchema.statics.hashPassword = function(password){
  return bcrypt.hash(password, 10);
};

export default mongoose.model('User', UserSchema);
