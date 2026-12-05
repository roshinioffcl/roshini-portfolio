
require('dotenv').config();

const mongoose = require('mongoose');
const Project = require('./models/Project');
const fs = require('fs').promises;
const path = require('path');

async function migrateProjects() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const filePath = path.join(__dirname, 'data', 'projects.json');
    const content = await fs.readFile(filePath, 'utf8');
    const projects = JSON.parse(content);

    if (!Array.isArray(projects)) {
      throw new Error('projects.json must contain an array');
    }

    for (const project of projects) {
      await Project.updateOne(
        { id: project.id },
        { $setOnInsert: project },
        { upsert: true }
      );
    }

    console.log(`${projects.length} projects migrated successfully!`);
  } catch (error) {
    console.error('Migration failed:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

migrateProjects();
