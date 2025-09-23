const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  thumbnail: { type: String, required: true }, // image URL or path
  video: { type: String, required: true },     // video URL or path
  count: { type: Number, default: 0 }          // watch count, starts at 0
});

const Movie = mongoose.model('Movie', movieSchema);
module.exports = Movie;