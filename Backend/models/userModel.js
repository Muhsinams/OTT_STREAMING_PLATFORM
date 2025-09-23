

const mongoose = require('mongoose');

const watchlistSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
  addedAt: { type: Date, default: Date.now }   
});


const watchHistorySchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: "Movie", required: true },
  watchedAt: { type: Date, default: Date.now }  
});

const authuserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  is_admin: { type: Boolean, default: false },
  is_blocked: { type: Boolean, default: false },
  
  // Nested subdocuments
  watchlist: [watchlistSchema],
  watchHistory: [watchHistorySchema]
});



const User = mongoose.model('User', authuserSchema);
module.exports = User;