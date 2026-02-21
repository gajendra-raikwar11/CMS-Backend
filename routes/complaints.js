import express from 'express';
import Complaint from '../models/Complaint.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Get all complaints (Admin) or user's complaints (Student)
router.get('/', authMiddleware, async (req, res) => {
  try {
    let complaints;
    if (req.user.role === 'ADMIN') {
      complaints = await Complaint.find().sort({ createdAt: -1 });
    } else {
      complaints = await Complaint.find({ studentId: req.user.id }).sort({ createdAt: -1 });
    }
    res.json(complaints);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create complaint
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, description, category, priority, studentName, attachmentUrl } = req.body;
    const newComplaint = new Complaint({
      studentId: req.user.id,
      studentName,
      title,
      description,
      category,
      priority,
      attachmentUrl,
      status: 'PENDING'
    });
    await newComplaint.save();
    res.status(201).json(newComplaint);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update status (Admin)
router.patch('/:id/status', authMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Unauthorized' });
    
    const { status } = req.body;
    const complaint = await Complaint.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Add comment
router.post('/:id/comments', authMiddleware, async (req, res) => {
  try {
    const { content, authorName, authorRole } = req.body;
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    complaint.comments.push({ authorName, authorRole, content });
    await complaint.save();
    res.json(complaint);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
