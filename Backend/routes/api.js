var express = require('express');
var router = express.Router();
const bcrypt = require('bcrypt');
const User = require('../models/userModel');
const Movie = require('../models/movieModel'); // ✅ Movie model
const crypto = require('crypto');
const jwt = require('jsonwebtoken');


// ---------------------
// Test API
// ---------------------
router.get('/simpleapi', (req,res) => {
  res.status(200).send({ text: 'Hello world, This is your first api call' });
});


// ---------------------
// Signup API
// ---------------------
router.post('/signupapi', (req, res) => {
  const { username, email, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return res.status(400).json({ message: 'Password and Confirm Password do not match' });
  }

  const user = new User({ email, password, username });
  const validationError = user.validateSync();
  if (validationError) {
    return res.status(400).json({ error: validationError.errors });
  }

  User.findOne({ email })
    .then(existingUser => {
      if (existingUser) {
        res.status(400).json({ message: 'Email already taken' });
        return;
      }
      return bcrypt.hash(password, 10);
    })
    .then(hashedPassword => {
      if (!hashedPassword) return;
      const newUser = new User({ email, password: hashedPassword, username });
      return newUser.save();
    })
    .then(savedUser => {
      if (!savedUser) return;
      res.status(201).json({ message: 'Account created successfully' });
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});


// ---------------------
// Secret key generator
// ---------------------
const generateSecretKey = () => {
  return crypto.randomBytes(32).toString('hex');
};
console.log("Generated JWT Secret: ", generateSecretKey());


// ---------------------
// Login API
// ---------------------
router.post('/loginapi', (req, res) => {
  User.findOne({ email: req.body.email })
    .then(user => {
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }
      return bcrypt.compare(req.body.password, user.password).then(isMatch => {
        if (!isMatch) {
          return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
          { userId: user._id },
          process.env.JWT_SECRET || "default_secret_key",
          { expiresIn: '1h' }
        );

        res.status(200).json({ 
          token,
          userId: user._id, // ✅ return userId for watchlist/history APIs
          username: user.username
        });
      });
    })
    .catch(error => {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    });
});



// ✅ Retrieve all movies
router.get('/retrieve_movie_api', async (req, res) => {
  try {
    const movies = await Movie.find();

    const serializedMovies = movies.map(movie => ({
      id: movie._id,
      title: movie.title,
      description: movie.description,
      thumbnail: movie.thumbnail,
      video: movie.video,
      count: movie.count
    }));

    res.status(200).json({ data: serializedMovies });
  } catch (error) {
    console.error("Error fetching movies:", error);
    res.status(500).json({ message: "❌ Internal Server Error" });
  }
});

// ✅ Get a particular movie by ID
router.get('/retrieve_movie_api/:id', async (req, res) => {
  try {
    const movieId = req.params.id;

    const movie = await Movie.findById(movieId);

    if (!movie) {
      return res.status(404).json({ message: "❌ Movie not found" });
    }

    const serializedMovie = {
      id: movie._id,
      title: movie.title,
      description: movie.description,
      thumbnail: movie.thumbnail,
      video: movie.video,
      count: movie.count
    };

    res.status(200).json({ data: serializedMovie });
  } catch (error) {
    console.error("Error fetching movie:", error);
    res.status(500).json({ message: "❌ Internal Server Error" });
  }
});



// ✅ Add to watchlist
router.post('/watchlist/add', async (req, res) => {
  try {
    const { userId, movieId } = req.body;

    if (!userId || !movieId) {
      return res.status(400).json({ message: "Missing userId or movieId" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Check existence safely
    const exists = user.watchlist.some(w => w.movieId?.toString() === movieId);
    if (exists) return res.status(400).json({ message: 'Movie already in watchlist' });

    // Push new movie
    user.watchlist.push({ movieId });
    await user.save();

    res.status(200).json({ message: 'Movie added to watchlist' });
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    res.status(500).json({ message: 'Internal Server Error', error: error.message });
  }
});



// ✅ Remove from watchlist
// ✅ Remove from watchlist and return updated list
router.delete('/watchlist/remove', async (req, res) => {
  try {
    const { userId, movieId } = req.body;

    if (!userId || !movieId) {
      return res.status(400).json({ message: "Missing userId or movieId" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { watchlist: { movieId } } },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: "User not found" });

    // Return updated movieIds only
    const updatedWatchlist = user.watchlist.map(item => item.movieId.toString());

    res.status(200).json({ 
      message: "Movie removed from watchlist",
      watchlist: updatedWatchlist
    });
  } catch (error) {
    console.error("Error removing from watchlist:", error);
    res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
});




// ✅ Get user’s watchlist
// ✅ Get user’s watchlist (using _id consistently)
// ✅ Get user’s watchlist (returns only movie IDs)
// ✅ Get user’s watchlist (using _id consistently)
router.get('/watchlist/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).populate('watchlist.movieId');

    if (!user) return res.status(404).json({ message: 'User not found' });

    // filter out null movieId
    const validWatchlist = user.watchlist.filter(item => item.movieId);

    res.json({ watchlist: validWatchlist });
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});



// ---------------------
// WATCH HISTORY ROUTES
// ---------------------

// ✅ Add to watch history
router.post('/watchhistory/add', async (req, res) => {
  try {
    const { userId, movieId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.watchHistory.push({ movieId });
    await user.save();

    res.status(200).json({ message: 'Movie added to watch history' });
  } catch (error) {
    console.error('Error adding to watch history:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

// ✅ Get user’s watch history
router.get('/watchhistory/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId).populate('watchHistory.movieId');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const history = user.watchHistory.map(item => ({
      id: item.movieId._id,
      title: item.movieId.title,
      thumbnail: item.movieId.thumbnail,
      watchedAt: item.watchedAt
    }));

    res.status(200).json({ history });
  } catch (error) {
    console.error('Error fetching watch history:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});




router.post("/changepassword/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const { oldPassword, newPassword } = req.body;

    // Find user
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found!" });

    // Check old password
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Old password is incorrect!" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Save new password
    user.password = hashedPassword;
    await user.save();

    res.json({ message: "✅ Password changed successfully!" });
  } catch (error) {
    res.status(500).json({ message: "❌ Error changing password", error });
  }
});

// ✅ Remove a movie from watch history
router.delete('/watchhistory/remove', async (req, res) => {
  try {
    const { userId, movieId } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Filter out the movie to remove it from watchHistory
    user.watchHistory = user.watchHistory.filter(
      (item) => item.movieId.toString() !== movieId
    );

    await user.save();

    res.status(200).json({ message: 'Movie removed from watch history' });
  } catch (error) {
    console.error('Error removing from watch history:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
});

module.exports = router