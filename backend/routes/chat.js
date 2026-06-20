import express from 'express';
import Message from '../models/Message.js';
import { protect, isGroupMember } from '../middleware/auth.js';

const router = express.Router({ mergeParams: true });

// @desc    Get message history for a group
// @route   GET /api/groups/:groupId/messages
// @access  Private (Group Member Only)
router.get('/', protect, isGroupMember, async (req, res) => {
  try {
    const messages = await Message.find({ groupId: req.params.groupId })
      .populate('sender', 'name email')
      .sort({ createdAt: 1 }) // Chronological order
      .limit(100); // Limit to last 100 messages
    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error retrieving chat history' });
  }
});

export default router;
