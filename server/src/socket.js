import Message from './models/Message.js';

export const onlineUsers = new Map(); // userId -> socketId

function getConversationKey(userIdA, userIdB) {
  return [String(userIdA), String(userIdB)].sort().join(':');
}

export function socketHandlers(io, socket) {
  const currentUser = socket.user;
  if (!currentUser) return;

  onlineUsers.set(currentUser.userId, socket.id);
  socket.broadcast.emit('user:online', { userId: currentUser.userId });

  socket.on('disconnect', () => {
    onlineUsers.delete(currentUser.userId);
    socket.broadcast.emit('user:offline', { userId: currentUser.userId });
  });

  socket.on('typing:start', ({ to }) => {
    const toSocketId = onlineUsers.get(String(to));
    if (toSocketId) io.to(toSocketId).emit('typing:start', { from: currentUser.userId });
  });

  socket.on('typing:stop', ({ to }) => {
    const toSocketId = onlineUsers.get(String(to));
    if (toSocketId) io.to(toSocketId).emit('typing:stop', { from: currentUser.userId });
  });

  socket.on('message:send', async ({ to, content, tempId }) => {
    if (!to || !content) return;
    const conversationKey = getConversationKey(currentUser.userId, to);
    const message = await Message.create({
      conversationKey,
      from: currentUser.userId,
      to,
      content,
      deliveredAt: null,
      readAt: null
    });

    const payload = { message: message.toObject(), tempId };

    // emit to sender immediately
    socket.emit('message:new', payload);

    const toSocketId = onlineUsers.get(String(to));
    if (toSocketId) {
      io.to(toSocketId).emit('message:new', payload);
      message.deliveredAt = new Date();
      await message.save();
      // notify delivery to both
      io.to(toSocketId).emit('message:delivered', { messageId: message._id });
      socket.emit('message:delivered', { messageId: message._id });
    }
  });

  socket.on('message:read', async ({ from }) => {
    // current user has read messages from 'from'
    const conversationKey = getConversationKey(currentUser.userId, from);
    const unread = await Message.find({
      conversationKey,
      to: currentUser.userId,
      readAt: null
    });
    if (unread.length === 0) return;
    const now = new Date();
    const ids = unread.map((m) => m._id);
    await Message.updateMany({ _id: { $in: ids } }, { $set: { readAt: now } });

    // notify both parties
    socket.emit('message:read', { messageIds: ids });
    const fromSocketId = onlineUsers.get(String(from));
    if (fromSocketId) io.to(fromSocketId).emit('message:read', { messageIds: ids });
  });
}
