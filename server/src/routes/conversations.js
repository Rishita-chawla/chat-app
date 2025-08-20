import express from 'express';
import mongoose from 'mongoose';
import Message from '../models/Message.js';

const router = express.Router();

// Get messages for conversation with user :id
router.get('/:id/messages', async (req, res) => {
  try {
    const otherUserId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(otherUserId)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }
    const key = [String(req.user.userId), String(otherUserId)].sort().join(':');
    const messages = await Message.find({ conversationKey: key })
      .sort({ createdAt: 1 })
      .lean();
    res.json(messages);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
