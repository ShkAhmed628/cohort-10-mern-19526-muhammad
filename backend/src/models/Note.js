import mongoose from 'mongoose';
const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    content: { type: String, default: '', maxlength: 200000 },
  },
  { timestamps: true },
);
noteSchema.index({ user: 1, updatedAt: -1 });
noteSchema.set('toJSON', {
  transform: (_doc, value) => {
    value.id = value._id.toString();
    delete value._id;
    delete value.__v;
    delete value.user;
    return value;
  },
});
export default mongoose.model('Note', noteSchema);
