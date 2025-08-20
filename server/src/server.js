import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import cors from 'cors';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';

import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import conversationsRouter from './routes/conversations.js';
import { authMiddlewareSocket, authMiddlewareRest } from './utils/auth.js';
import { socketHandlers, onlineUsers } from './socket.js';

const app = express();

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || '*';

app.use(cors({ origin: CLIENT_ORIGIN === '*' ? true : CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

app.get('/health', (_, res) => res.json({ status: 'ok' }));

// REST routes
app.use('/auth', authRouter);
app.use(authMiddlewareRest);
app.use('/users', usersRouter);
app.use('/conversations', conversationsRouter);

// DB connect
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('Missing MONGO_URI');
  process.exit(1);
}
await mongoose.connect(MONGO_URI);
console.log('MongoDB connected');

// HTTP + Socket.IO
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: CLIENT_ORIGIN === '*' ? true : CLIENT_ORIGIN,
    methods: ['GET', 'POST']
  }
});

io.use(authMiddlewareSocket);
io.on('connection', (socket) => socketHandlers(io, socket));

server.listen(PORT, () => console.log(`Server listening on :${PORT}`));
