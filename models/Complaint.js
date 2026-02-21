import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  authorName: { type: String, required: true },
  authorRole: { type: String, required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, {
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id;
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

const complaintSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  priority: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['PENDING', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'], 
    default: 'PENDING' 
  },
  sentiment: { type: String },
  aiSummary: { type: String },
  attachmentUrl: { type: String },
  comments: [commentSchema]
}, { 
  timestamps: true,
  toJSON: {
    virtuals: true,
    transform: (doc, ret) => {
      ret.id = ret._id;
      if (ret.studentId) ret.studentId = ret.studentId.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

const Complaint = mongoose.model('Complaint', complaintSchema);
export default Complaint;
