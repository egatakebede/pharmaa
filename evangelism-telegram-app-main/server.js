import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import Joi from 'joi';
import dotenv from 'dotenv';
import { sendLoginNotification } from './services/emailService.js';
import { recordLoginAttempt } from './services/loginHistoryService.js';
import { generateOTP, sendOTP, verifyOTP, sendMultiChannelOTP } from './services/otpService.js';
import { sendInviteEmail } from './services/inviteService.js';
import './services/telegramService.js';

dotenv.config();

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Database connection
let db;
open({
  filename: './evangelism.db',
  driver: sqlite3.Database
}).then(database => {
  db = database;
  console.log('Connected to SQLite database');
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));

// JWT middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) return res.sendStatus(401);
  
  jwt.verify(token, process.env.JWT_SECRET || 'secret', (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  next();
};

// Auth routes
// Unified login route for both admin and user
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const user = await db.get(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Admin requires OTP
    if (user.role === 'admin') {
      const otp = generateOTP();
      console.log('='.repeat(50));
      console.log('ADMIN LOGIN - OTP GENERATED');
      console.log('Email:', email);
      console.log('OTP:', otp);
      console.log('='.repeat(50));
      await sendOTP(email, otp);
      
      res.json({ requiresOTP: true, userId: user.id, devOTP: otp });
    } else {
      // User login directly
      const token = jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '7d' }
      );
      
      const ipAddress = req.ip;
      const userAgent = req.headers['user-agent'];
      recordLoginAttempt(user.id, ipAddress, userAgent).catch(console.error);
      
      res.json({ 
        token, 
        user: { 
          id: user.id, 
          name: user.name, 
          email: user.email, 
          role: user.role 
        } 
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

app.post('/auth/verify-login-otp', async (req, res) => {
  const { email, otp } = req.body;
  
  try {
    if (!verifyOTP(email, otp)) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];
    recordLoginAttempt(user.id, ipAddress, userAgent).catch(console.error);
    
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    res.status(500).json({ error: 'OTP verification failed' });
  }
});

app.post('/auth/google-login', async (req, res) => {
  const { idToken } = req.body;
  
  try {
    // In production, verify the token with Firebase Admin SDK
    // For now, decode the JWT to get email (NOT SECURE - just for demo)
    const base64Url = idToken.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(Buffer.from(base64, 'base64').toString());
    const email = payload.email;
    
    let user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    
    if (!user) {
      // Auto-create user from Google account
      const userId = Date.now().toString();
      await db.run(
        'INSERT INTO users (id, name, email, password_hash, role, language) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, payload.name || email.split('@')[0], email, '', 'user', 'en']
      );
      user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
    }
    
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({ error: 'Google login failed' });
  }
});


// Forgot password route
app.post('/auth/forgot-password', async (req, res) => {
  const { email } = req.body;
  
  try {
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Generate reset token
    const resetToken = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '1h' }
    );
    
    // Send reset email (implement sendPasswordResetEmail)
    // await sendPasswordResetEmail(email, resetToken);
    
    res.json({ message: 'Password reset link sent to your email' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to send reset email' });
  }
});

app.post('/auth/send-otp', async (req, res) => {
  const { email } = req.body;
  
  try {
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const otp = generateOTP();
    await sendOTP(email, otp);
    
    res.json({ message: 'OTP sent successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

app.post('/auth/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  
  try {
    if (!verifyOTP(email, otp)) {
      return res.status(400).json({ error: 'Invalid or expired OTP' });
    }
    
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    // Record login attempt
    const ipAddress = req.ip;
    const userAgent = req.headers['user-agent'];
    recordLoginAttempt(user.id, ipAddress, userAgent).catch(console.error);

    // Send login notification
    const loginTime = new Date().toLocaleString();
    sendLoginNotification(user.email, ipAddress, loginTime).catch(console.error);
    
    res.json({ 
      token, 
      user: { 
        id: user.id, 
        name: user.name, 
        email: user.email, 
        role: user.role 
      } 
    });
  } catch (error) {
    res.status(500).json({ error: 'OTP verification failed' });
  }
});

app.post('/auth/verify-invite-token', async (req, res) => {
  const { token } = req.body;
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    
    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [decoded.email]);
    if (existingUser) {
      return res.status(400).json({ error: 'User already registered' });
    }
    
    res.json({ 
      valid: true, 
      email: decoded.email, 
      role: decoded.role 
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(400).json({ error: 'Invitation expired' });
    }
    res.status(400).json({ error: 'Invalid invitation token' });
  }
});

app.post('/auth/register', async (req, res) => {
  const schema = Joi.object({
    name: Joi.string().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    inviteToken: Joi.string().required()
  });
  
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ error: error.details[0].message });
  
  const { name, email, password, inviteToken } = value;
  
  try {
    // Verify invite token
    const decoded = jwt.verify(inviteToken, process.env.JWT_SECRET || 'secret');
    if (decoded.email !== email) {
      return res.status(400).json({ error: 'Invalid invitation' });
    }
    
    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Create user
    const userId = Date.now().toString();
    await db.run(
      'INSERT INTO users (id, name, email, password_hash, role, language) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, name, email, passwordHash, decoded.role, 'en']
    );
    
    const user = { id: userId, name, email, role: decoded.role, language: 'en' };
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    res.json({ token, user });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(400).json({ error: 'Invitation expired' });
    }
    res.status(500).json({ error: 'Registration failed' });
  }
});



// Topic routes
app.get('/topics', authenticateToken, async (req, res) => {
  try {
    let query = 'SELECT * FROM topics WHERE published = 1';
    let params = [];
    
    if (req.user.role === 'user') {
      query = `
        SELECT t.* FROM topics t 
        JOIN user_topics ut ON t.id = ut.topic_id 
        WHERE ut.user_id = ? AND t.published = 1
      `;
      params = [req.user.id];
    }
    
    const result = await db.all(query, params);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch topics' });
  }
});

app.get('/topics/:id', authenticateToken, async (req, res) => {
  try {
    const result = await db.get('SELECT * FROM topics WHERE id = ?', [req.params.id]);
    if (!result) {
      return res.status(404).json({ error: 'Topic not found' });
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch topic' });
  }
});

app.put('/admin/topics/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { title, summary, contentHtml, verses, media, quiz, difficulty, category, published } = req.body;

  try {
    await db.run(
      'UPDATE topics SET title = ?, summary = ?, content_html = ?, verses = ?, media = ?, quiz = ?, difficulty = ?, category = ?, published = ? WHERE id = ?',
      [title, summary, contentHtml, JSON.stringify(verses), JSON.stringify(media), JSON.stringify(quiz), difficulty, category, published, id]
    );
    
    const topic = await db.get('SELECT * FROM topics WHERE id = ?', [id]);
    res.json(topic);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update topic' });
  }
});

app.put('/admin/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;

  try {
    await db.run(
      'UPDATE users SET name = ?, email = ? WHERE id = ?',
      [name, email, id]
    );
    
    const user = await db.get('SELECT * FROM users WHERE id = ?', [id]);
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user' });
  }
});

app.delete('/admin/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    await db.run('DELETE FROM users WHERE id = ?', [id]);
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

app.put('/admin/users/:id/promote', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    await db.run('UPDATE users SET role = ? WHERE id = ?', ['admin', id]);
    res.sendStatus(200);
  } catch (error) {
    res.status(500).json({ error: 'Failed to promote user' });
  }
});

app.delete('/admin/topics/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    await db.run('DELETE FROM topics WHERE id = ?', [id]);
    res.sendStatus(204);
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete topic' });
  }
});

app.get('/users/:id/recent-activity', authenticateToken, async (req, res) => {
  const { id } = req.params;

  // Ensure the logged-in user can only access their own activity
  if (req.user.id !== id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const activities = await db.all(`
      SELECT 'completion' as type, t.title as topic, ut.completed_at as time
      FROM user_topics ut
      JOIN topics t ON t.id = ut.topic_id
      WHERE ut.user_id = ? AND ut.completed = 1
      UNION ALL
      SELECT 'quiz' as type, t.title as topic, uqa.created_at as time
      FROM user_quiz_attempts uqa
      JOIN topics t ON t.id = uqa.topic_id
      WHERE uqa.user_id = ?
      ORDER BY time DESC
      LIMIT 10
    `, [id, id]);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recent activity' });
  }
});

// Admin routes
app.post('/admin/topics', authenticateToken, requireAdmin, async (req, res) => {
  const { title, summary, contentHtml, verses, media, quiz, difficulty, category } = req.body;
  
  try {
    const topicId = Date.now().toString();
    await db.run(
      'INSERT INTO topics (id, title, summary, content_html, verses, media, quiz, difficulty, category, created_by, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [topicId, title, summary, contentHtml, JSON.stringify(verses), JSON.stringify(media), JSON.stringify(quiz), difficulty, category, req.user.id, 1]
    );
    
    const topic = await db.get('SELECT * FROM topics WHERE id = ?', [topicId]);
    res.json(topic);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create topic' });
  }
});

app.get('/admin/stats', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const activeUsers = await db.get('SELECT COUNT(*) as count FROM users WHERE role = ?', ['user']);
    const publishedTopics = await db.get('SELECT COUNT(*) as count FROM topics WHERE published = 1');
    const avgCompletion = await db.get(`
      SELECT AVG(completed_topics) as avg 
      FROM (
        SELECT COUNT(CASE WHEN ut.completed = 1 THEN 1 END) as completed_topics
        FROM users u 
        LEFT JOIN user_topics ut ON u.id = ut.user_id 
        WHERE u.role = 'user'
        GROUP BY u.id
      )
    `);
    const pendingInvites = 0; // No longer using invite codes

    res.json({
      activeUsers: activeUsers.count,
      publishedTopics: publishedTopics.count,
      avgCompletion: avgCompletion.avg || 0,
      pendingInvites: pendingInvites,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

app.get('/admin/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await db.all(`
      SELECT u.*, 
        COUNT(ut.topic_id) as assigned_topics,
        COUNT(CASE WHEN ut.completed = 1 THEN 1 END) as completed_topics
      FROM users u 
      LEFT JOIN user_topics ut ON u.id = ut.user_id 
      GROUP BY u.id
    `);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.post('/admin/invite-user', authenticateToken, requireAdmin, async (req, res) => {
  const { email, phone, role = 'user' } = req.body;
  
  try {
    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    
    // Generate invite token
    const inviteToken = jwt.sign(
      { email, phone, role, invitedBy: req.user.id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    // Get admin info
    const admin = await db.get('SELECT name FROM users WHERE id = ?', [req.user.id]);
    
    // Send invite email
    await sendInviteEmail(email, inviteToken, admin.name);
    
    res.json({ message: 'Invitation sent successfully', email });
  } catch (error) {
    console.error('Failed to send invitation:', error);
    res.status(500).json({ error: 'Failed to send invitation' });
  }
});

app.post('/auth/register-with-invite', async (req, res) => {
  const { token, name, password, phone, language } = req.body;
  
  try {
    // Verify invite token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    const { email, role } = decoded;
    
    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser) {
      return res.status(400).json({ error: 'User already registered' });
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);
    
    // Create user
    const userId = Date.now().toString();
    await db.run(
      'INSERT INTO users (id, name, email, phone, password_hash, role, language) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, name, email, phone, passwordHash, role, language || 'en']
    );
    
    const user = { id: userId, name, email, phone, role, language: language || 'en' };
    const authToken = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );
    
    res.json({ token: authToken, user });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(400).json({ error: 'Invitation expired' });
    }
    res.status(500).json({ error: 'Registration failed' });
  }
});



app.post('/admin/change-password', authenticateToken, requireAdmin, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;

  try {
    const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 10);
    await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [newPasswordHash, userId]);

    res.sendStatus(200);
  } catch (error) {
    res.status(500).json({ error: 'Failed to change password' });
  }
});

app.post('/admin/preferences/language', authenticateToken, requireAdmin, async (req, res) => {
  const { language } = req.body;
  console.log('Saving language preference:', language);
  res.sendStatus(200);
});

app.post('/admin/preferences/notifications', authenticateToken, requireAdmin, async (req, res) => {
  const { preferences } = req.body;
  console.log('Saving notification preferences:', preferences);
  res.sendStatus(200);
});

app.get('/admin/export/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const users = await db.all('SELECT id, name, email, role, language, created_at FROM users');
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to export users' });
  }
});

// Message routes
app.post('/messages', authenticateToken, async (req, res) => {
  const { content } = req.body;
  
  try {
    const user = await db.get('SELECT name FROM users WHERE id = ?', [req.user.id]);
    const userName = user?.name || 'Unknown User';
    const messageId = Date.now().toString();
    
    await db.run(
      'INSERT INTO messages (id, user_id, user_name, content) VALUES (?, ?, ?, ?)',
      [messageId, req.user.id, userName, content]
    );
    
    const message = await db.get('SELECT * FROM messages WHERE id = ?', [messageId]);
    io.emit('new_message', message);
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

app.get('/admin/messages', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = await db.all('SELECT * FROM messages ORDER BY created_at DESC');
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

app.post('/messages/:messageId/reply', authenticateToken, requireAdmin, async (req, res) => {
  const { messageId } = req.params;
  const { reply } = req.body;
  
  try {
    await db.run(
      'UPDATE messages SET reply = ?, reply_at = datetime("now"), read = 1 WHERE id = ?',
      [reply, messageId]
    );
    
    const message = await db.get('SELECT * FROM messages WHERE id = ?', [messageId]);
    io.emit('message_reply', message);
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: 'Failed to reply to message' });
  }
});

app.post('/messages/:messageId/read', authenticateToken, requireAdmin, async (req, res) => {
  const { messageId } = req.params;

  try {
    await db.run(
      'UPDATE messages SET read = 1 WHERE id = ?',
      [messageId]
    );
    
    res.sendStatus(200);
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});

app.get('/admin/analytics-summary', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const lessonsViewed = await db.get('SELECT COUNT(*) as count FROM user_topic_progress');
    const quizzesCompleted = await db.get('SELECT COUNT(*) as count FROM user_quiz_attempts WHERE score >= 80');
    const topicsCompleted = await db.get('SELECT COUNT(*) as count FROM user_topics WHERE completed = 1');

    res.json({
      lessonsViewed: lessonsViewed.count,
      quizzesCompleted: quizzesCompleted.count,
      topicsCompleted: topicsCompleted.count,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch analytics summary' });
  }
});

app.get('/admin/login-history', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const history = await db.all(`
      SELECT lh.*, u.name, u.email 
      FROM login_history lh
      JOIN users u ON u.id = lh.user_id
      ORDER BY lh.timestamp DESC
      LIMIT 50
    `);
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch login history' });
  }
});

app.get('/users/:id/login-history', authenticateToken, async (req, res) => {
  const { id } = req.params;
  
  if (req.user.id !== id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const history = await db.all(
      'SELECT * FROM login_history WHERE user_id = ? ORDER BY timestamp DESC LIMIT 10',
      [id]
    );
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch login history' });
  }
});

app.get('/api/leaderboard', authenticateToken, async (req, res) => {
  const { timeframe = 'week' } = req.query;
  
  try {
    let dateFilter = '';
    if (timeframe === 'week') {
      dateFilter = "AND ut.completed_at >= datetime('now', '-7 days')";
    } else if (timeframe === 'month') {
      dateFilter = "AND ut.completed_at >= datetime('now', '-30 days')";
    }
    
    const leaderboard = await db.all(`
      SELECT 
        u.id,
        u.name,
        COUNT(CASE WHEN ut.completed = 1 THEN 1 END) as completed_topics,
        ROUND(AVG(CASE WHEN ut.progress > 0 THEN ut.progress ELSE 0 END), 0) as total_progress,
        COALESCE(SUM(CASE WHEN ut.completed = 1 THEN 30 ELSE ut.progress * 0.5 END), 0) as time_spent,
        0 as streak
      FROM users u
      LEFT JOIN user_topics ut ON u.id = ut.user_id ${dateFilter}
      WHERE u.role = 'user'
      GROUP BY u.id, u.name
      ORDER BY completed_topics DESC, total_progress DESC, time_spent DESC
    `);
    
    // Add rank to each entry
    const rankedLeaderboard = leaderboard.map((entry, index) => ({
      ...entry,
      rank: index + 1,
      timeSpent: Math.round(entry.time_spent),
      totalProgress: entry.total_progress || 0,
      completedTopics: entry.completed_topics
    }));
    
    res.json(rankedLeaderboard);
  } catch (error) {
    console.error('Failed to fetch leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

app.post('/api/user/preferences', authenticateToken, async (req, res) => {
  const { language, notifications, darkMode } = req.body;
  const userId = req.user.id;

  try {
    await db.run(
      'UPDATE users SET language = ? WHERE id = ?',
      [language, userId]
    );
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to update user preferences:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
});

app.get('/api/user/export', authenticateToken, async (req, res) => {
  const userId = req.user.id;

  try {
    const user = await db.get('SELECT id, name, email, language, created_at FROM users WHERE id = ?', [userId]);
    const progress = await db.all('SELECT topic_id, progress, completed FROM user_topics WHERE user_id = ?', [userId]);
    const topics = await db.all('SELECT id, title FROM topics WHERE id IN (SELECT topic_id FROM user_topics WHERE user_id = ?)', [userId]);
    
    const exportData = {
      user,
      progress,
      topics,
      exportDate: new Date().toISOString()
    };
    
    res.json(exportData);
  } catch (error) {
    console.error('Failed to export user data:', error);
    res.status(500).json({ error: 'Failed to export data' });
  }
});

app.get('/admin/recent-activity', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const activities = await db.all(`
      SELECT 'signup' as type, u.name as user, 'Signed up' as action, '' as topic, u.created_at as time
      FROM users u
      WHERE u.role = 'user'
      UNION ALL
      SELECT 'completion' as type, u.name as user, 'Completed topic' as action, t.title as topic, ut.completed_at as time
      FROM user_topics ut
      JOIN users u ON u.id = ut.user_id
      JOIN topics t ON t.id = ut.topic_id
      WHERE ut.completed = 1
      UNION ALL
      SELECT 'login' as type, u.name as user, 'Logged in' as action, lh.ip_address as topic, lh.timestamp as time
      FROM login_history lh
      JOIN users u ON u.id = lh.user_id
      ORDER BY time DESC
      LIMIT 15
    `);
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch recent activity' });
  }
});

// Topic reaction routes
app.post('/api/topics/:id/react', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { emoji, userId } = req.body;
  
  try {
    // Get current topic
    const topic = await db.get('SELECT * FROM topics WHERE id = ?', [id]);
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }
    
    let reactions = topic.reactions ? JSON.parse(topic.reactions) : {};
    
    // Toggle reaction
    if (!reactions[emoji]) {
      reactions[emoji] = [];
    }
    
    const userIndex = reactions[emoji].indexOf(userId);
    if (userIndex > -1) {
      reactions[emoji].splice(userIndex, 1);
      if (reactions[emoji].length === 0) {
        delete reactions[emoji];
      }
    } else {
      reactions[emoji].push(userId);
    }
    
    // Update topic
    await db.run(
      'UPDATE topics SET reactions = ? WHERE id = ?',
      [JSON.stringify(reactions), id]
    );
    
    const updatedTopic = await db.get('SELECT * FROM topics WHERE id = ?', [id]);
    updatedTopic.reactions = JSON.parse(updatedTopic.reactions || '{}');
    
    res.json(updatedTopic);
  } catch (error) {
    res.status(500).json({ error: 'Failed to react to topic' });
  }
});

app.post('/api/topics/:id/comment', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { content, userId, userName } = req.body;
  
  try {
    // Get current topic
    const topic = await db.get('SELECT * FROM topics WHERE id = ?', [id]);
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }
    
    let comments = topic.comments ? JSON.parse(topic.comments) : [];
    
    const newComment = {
      id: Date.now().toString(),
      userId,
      userName,
      content,
      timestamp: new Date().toISOString(),
      reactions: {}
    };
    
    comments.push(newComment);
    
    // Update topic
    await db.run(
      'UPDATE topics SET comments = ? WHERE id = ?',
      [JSON.stringify(comments), id]
    );
    
    const updatedTopic = await db.get('SELECT * FROM topics WHERE id = ?', [id]);
    updatedTopic.reactions = JSON.parse(updatedTopic.reactions || '{}');
    updatedTopic.comments = JSON.parse(updatedTopic.comments || '[]');
    
    res.json(updatedTopic);
  } catch (error) {
    res.status(500).json({ error: 'Failed to comment on topic' });
  }
});

app.post('/api/topics/:id/comments/:commentId/react', authenticateToken, async (req, res) => {
  const { id, commentId } = req.params;
  const { emoji, userId } = req.body;
  
  try {
    // Get current topic
    const topic = await db.get('SELECT * FROM topics WHERE id = ?', [id]);
    if (!topic) {
      return res.status(404).json({ error: 'Topic not found' });
    }
    
    let comments = topic.comments ? JSON.parse(topic.comments) : [];
    const commentIndex = comments.findIndex(c => c.id === commentId);
    
    if (commentIndex === -1) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    if (!comments[commentIndex].reactions) {
      comments[commentIndex].reactions = {};
    }
    
    if (!comments[commentIndex].reactions[emoji]) {
      comments[commentIndex].reactions[emoji] = [];
    }
    
    const userIndex = comments[commentIndex].reactions[emoji].indexOf(userId);
    if (userIndex > -1) {
      comments[commentIndex].reactions[emoji].splice(userIndex, 1);
      if (comments[commentIndex].reactions[emoji].length === 0) {
        delete comments[commentIndex].reactions[emoji];
      }
    } else {
      comments[commentIndex].reactions[emoji].push(userId);
    }
    
    // Update topic
    await db.run(
      'UPDATE topics SET comments = ? WHERE id = ?',
      [JSON.stringify(comments), id]
    );
    
    const updatedTopic = await db.get('SELECT * FROM topics WHERE id = ?', [id]);
    updatedTopic.reactions = JSON.parse(updatedTopic.reactions || '{}');
    updatedTopic.comments = JSON.parse(updatedTopic.comments || '[]');
    
    res.json(updatedTopic);
  } catch (error) {
    res.status(500).json({ error: 'Failed to react to comment' });
  }
});

// WebSocket connection
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});
const PORT = 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});