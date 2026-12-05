require('dotenv').config();
const mongoose = require('mongoose');
const Project = require('./models/Project');
const samples = [
  { title: 'Task Manager App', description: 'A full-stack to-do app with authentication and drag-and-drop boards.', tech: ['React', 'Node.js', 'MongoDB'], liveUrl: '#', repoUrl: '#', featured: true },
  { title: 'Weather Dashboard', description: 'Real-time weather and 5-day forecast using a public API.', tech: ['JavaScript', 'REST API'], liveUrl: '#', repoUrl: '#' },
  { title: 'Blog Platform', description: 'Markdown blog with comments and an admin panel.', tech: ['Express', 'MongoDB'], repoUrl: '#' }
];
(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Project.deleteMany({});
  await Project.insertMany(samples);
  console.log('Seeded', samples.length, 'projects');
  process.exit(0);
})();
