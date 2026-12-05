
const mongoose = require('mongoose');
const { randomUUID } = require('crypto');

const projectSchema = new mongoose.Schema({
  id: {
    type: String,
    default: randomUUID,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  tech: {
    type: [String],
    default: []
  },
  liveUrl: {
    type: String,
    default: '#'
  },
  repoUrl: {
    type: String,
    default: '#'
  },
  featured: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model('Project', projectSchema);
