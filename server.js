// server.js
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const connectDB = require(path.join(__dirname, 'config', 'db.js'));

const app = express();

// --- CORS (allow Authorization header) ---
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- Socket.IO ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true
  }
});
app.set('io', io);

io.on('connection', (socket) => {
  console.log('🔌 connected:', socket.id);

  socket.on('joinProject', (projectId) => socket.join(`project:${projectId}`));
  socket.on('me', (userId) => socket.join(`user:${userId}`));

  // Direct messages (DM)
  socket.on('message', (msg) => {
    // Expect { from, to, text, createdAt? }
    if (msg?.to)  io.to(`user:${msg.to}`).emit('message', msg);
    if (msg?.from) io.to(`user:${msg.from}`).emit('message', msg);
  });

  // Project room chat
  socket.on('project:message', ({ projectId, message }) => {
    // message = { user, content, timestamp }
    if (!projectId || !message) return;
    io.to(`project:${projectId}`).emit('project:message', { projectId, ...message });
  });
});

// --- API Routes ---
// ⚠️ Make sure filenames & cases match exactly on disk (Linux is case-sensitive)
app.use('/api/auth',        require(path.join(__dirname, 'routes', 'api', 'authroutes.js')));
app.use('/api/auth/google', require(path.join(__dirname, 'routes', 'api', 'googleauth.js')));

app.use('/api/users',       require(path.join(__dirname, 'routes', 'api', 'userroutes.js')));
app.use('/api/projects',    require(path.join(__dirname, 'routes', 'api', 'projectroutes.js')));
app.use('/api/tasks',       require(path.join(__dirname, 'routes', 'api', 'taskroutes.js')));
app.use('/api/notifications', require(path.join(__dirname, 'routes', 'api', 'notificationroutes.js')));
app.use('/api/skills',      require(path.join(__dirname, 'routes', 'api', 'skillroutes.js')));
app.use('/api/follows',     require(path.join(__dirname, 'routes', 'api', 'followroutes.js')));

// ✅ Keep only ONE messages router. Name the file EXACTLY like below:
app.use('/api/messages',    require(path.join(__dirname, 'routes', 'api', 'messageRoutes.js')));

app.use('/api/comments',    require(path.join(__dirname, 'routes', 'api', 'commentroutes.js')));
app.use('/api/discovery',   require(path.join(__dirname, 'routes', 'api', 'discoveryroutes.js')));
app.use('/api/milestones',  require(path.join(__dirname, 'routes', 'api', 'milestoneroutes.js')));
app.use('/api/meetings',    require(path.join(__dirname, 'routes', 'api', 'meetingroutes.js')));
app.use('/api/analytics', require(path.join(__dirname, 'routes', 'api', 'analyticsRoutes.js')));
app.use('/api/routines',  require(path.join(__dirname, 'routes', 'api', 'routineRoutes.js')));



// (Optional) health check
app.get('/api/health', (_req, res) => res.json({ ok: true }));

// --- Start ---
connectDB().then(() => {
  const port = process.env.PORT || 5000;
  server.listen(port, () => console.log('🚀 Server running on', port));
});
