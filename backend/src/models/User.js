import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^\S+@\S+\.\S+$/,
    },
    password: { type: String, required: true, select: false },
  },
  { timestamps: true },
);
userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password'))
    this.password = await bcrypt.hash(this.password, 12);
});
userSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this._id.toString(),
    name: this.fullName,
    fullName: this.fullName,
    email: this.email,
    createdAt: this.createdAt,
  };
};
export default mongoose.model('User', userSchema);
