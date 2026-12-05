require('dotenv').config();
const Project = require('./models/Project');
const Message = require('./models/Message');
const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);
const mongoose = require('mongoose');
const cors = require('cors');
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000'
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Admin authentication
function requireAdmin(req, res, next) {
  const adminKey = process.env.ADMIN_KEY;

  if (!adminKey || req.get('x-admin-key') !== adminKey) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  next();
}


// GET all projects
app.get('/api/projects', async (req, res) => {
  try {
    const projects = await Project.find().sort({ featured: -1 });
    res.json(projects);
  } catch (error) {
    console.error('Could not load projects:', error.message);
    res.status(500).json({ error: 'Could not load projects' });
  }
});


// ADD a project
app.post('/api/projects', requireAdmin, async (req, res) => {
  try {
    const {
      title,
      description,
      tech = [],
      liveUrl = '#',
      repoUrl = '#',
      featured = false
    } = req.body;

    if (
      typeof title !== 'string' || !title.trim() ||
      typeof description !== 'string' || !description.trim() ||
      !Array.isArray(tech)
    ) {
      return res.status(400).json({ error: 'Invalid project data' });
    }

    const project = await Project.create({
      title: title.trim(),
      description: description.trim(),
      tech,
      liveUrl,
      repoUrl,
      featured: Boolean(featured)
    });

    res.status(201).json(project);
  } catch (error) {
    console.error('Could not create project:', error.message);
    res.status(500).json({ error: 'Could not create project' });
  }
});


// UPDATE a project
app.put('/api/projects/:id', requireAdmin, async (req, res) => {
  try {
    const allowedFields = [
      'title', 'description', 'tech',
      'liveUrl', 'repoUrl', 'featured'
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const project = await Project.findOneAndUpdate(
      { id: req.params.id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    console.error('Could not update project:', error.message);
    res.status(500).json({ error: 'Could not update project' });
  }
});


// DELETE a project
app.delete('/api/projects/:id', requireAdmin, async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      id: req.params.id
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.status(204).end();
  } catch (error) {
    console.error('Could not delete project:', error.message);
    res.status(500).json({ error: 'Could not delete project' });
  }
});



// CONTACT form
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body || {};

    if (
      typeof name !== 'string' || !name.trim() ||
      typeof email !== 'string' ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      typeof message !== 'string' || !message.trim()
    ) {
      return res.status(400).json({
        error: 'Name, a valid email, and a message are required.'
      });
    }

    // Save the message in MongoDB
    await Message.create({
      name: name.trim(),
      email: email.trim(),
      message: message.trim()
    });

    // Send email notification through Resend
    const { data, error } = await resend.emails.send({
      from: 'Roshini Portfolio <onboarding@resend.dev>',
      to: ['roshini.offcl8307@gmail.com'],
      subject: `New portfolio message from ${name.trim()}`,
      text: `You received a new message!

Name: ${name.trim()}
Email: ${email.trim()}

Message:
${message.trim()}`
    });

    if (error) {
      console.error('Resend email error:', error);
      return res.status(502).json({
        error: 'Message saved, but email notification failed.'
      });
    }

    console.log('Email notification sent:', data.id);

    res.status(201).json({ ok: true });

  } catch (error) {
    console.error('Contact form error:', error.message);
    res.status(500).json({
      error: 'Could not process your message.'
    });
  }
});


// MongoDB connection and server startup
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully!');
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
  });