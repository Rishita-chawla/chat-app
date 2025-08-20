import express from 'express';
import User from '../models/User.js';
import Message from '../models/Message.js';

const router = express.Router();

// Get all users except current, with last message and unread count
router.get('/', async (req, res) => {
  try {
    const currentUserId = req.user.userId;
    const users = await User.find({ _id: { $ne: currentUserId } })
      .select('_id name email lastSeenAt')
      .lean();

    // Fetch last messages and unread counts per user
    const results = await Promise.all(
      users.map(async (u) => {
        const key = [String(currentUserId), String(u._id)].sort().join(':');
        const lastMessage = await Message.findOne({ conversationKey: key })
          .sort({ createdAt: -1 })
          .lean();
        const unreadCount = await Message.countDocuments({
          conversationKey: key,
          to: currentUserId,
          readAt: null
        });
        return { ...u, lastMessage, unreadCount };
      })
    );

    res.json(results);
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
