var express = require('express');
var router = express.Router();
const bcrypt = require("bcryptjs");
const Movie = require('../models/movieModel.js');   
const User = require('../models/userModel.js');  
const multer = require("multer");
const path = require("path");

// ================= Multer Config =================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === "thumbnail") {
      cb(null, "public/uploads/thumbnails");
    } else if (file.fieldname === "video") {
      cb(null, "public/uploads/videos");
    }
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// ============= Middleware =================
function checkAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect('/login'); // not logged in
  }
  next();
}

function checkAdmin(req, res, next) {
  if (!req.session.user || !req.session.user.is_admin) {
    return res.status(403).send("Access denied. Admins only.");
  }
  next();
}

// ================= Routes =================

// Home page (public)
router.get('/', (req, res) => {
  res.render('home', { user: req.session.user });
});

// Login page
router.get('/login', (req, res) => {
  res.render('login');
});

// Login POST
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).send("User not found");

    if (!user.is_admin) return res.status(403).send("Access denied. Only admins can login.");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).send("Invalid credentials");

    // BLOCKED CHECK
    if (user.is_blocked) return res.status(403).send("Your account is blocked. Contact admin.");

    // Save user in session
    req.session.userId = user._id;
    req.session.user = { _id: user._id, email: user.email, is_admin: user.is_admin };

    res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});



// Logout with POST
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).send("Could not log out");
    }
    res.clearCookie("connect.sid");
    res.redirect('/');
  });
});



// ================= Dashboard & Movie Routes =================

// Dashboard (admin only)
router.get('/dashboard', checkAuth, checkAdmin, async (req, res) => {
  try {
    const currentPage = parseInt(req.query.page) || 1;
    const limit = 5;
    const skip = (currentPage - 1) * limit;

    const searchQuery = req.query.search || "";
    let filter = {};
    if (searchQuery) {
      filter = { title: { $regex: searchQuery, $options: "i" } }; // case-insensitive search
    }

    const totalMovies = await Movie.countDocuments(filter);
    const totalPages = Math.ceil(totalMovies / limit);

    const movies = await Movie.find(filter).skip(skip).limit(limit);

    res.render('dashboard', { 
      user: req.session.user,
      movies,
      currentPage,
      totalPages,
      searchQuery 
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});


// Add movie (GET)
router.get('/addmovie', checkAuth, checkAdmin, (req, res) => {
  res.render('addMovie', { user: req.session.user });
});

// Add movie (POST)
router.post('/addmovie', checkAuth, checkAdmin,
  upload.fields([{ name: "thumbnail", maxCount: 1 }, { name: "video", maxCount: 1 }]),
  async (req, res) => {
    try {
      const { title, description } = req.body;

      const thumbnail = req.files["thumbnail"]?.[0] ? "/uploads/thumbnails/" + req.files["thumbnail"][0].filename : "";
      const video = req.files["video"]?.[0] ? "/uploads/videos/" + req.files["video"][0].filename : "";

      const newMovie = new Movie({ title, description, thumbnail, video });
      await newMovie.save();

      res.redirect('/dashboard');
    } catch (err) {
      console.error(err);
      res.status(500).send("Error saving movie");
    }
  }
);

// View single movie (public)
router.get('/viewmovie/:id', async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).send("Movie not found");

    let inWatchlist = false;
    if (req.session.user) {
      const user = await User.findById(req.session.user._id);
      inWatchlist = user.watchlist.some(item => item.movieId.toString() === movie._id.toString());
    }

    res.render('viewMovie', { movie, inWatchlist, user: req.session.user });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Toggle watchlist
router.post('/watchlist/toggle/:movieId', checkAuth, async (req, res) => {
  try {
    const user = await User.findById(req.session.user._id);
    const movieId = req.params.movieId;

    const index = user.watchlist.findIndex(item => item.movieId.toString() === movieId);
    if (index > -1) {
      user.watchlist.splice(index, 1);
    } else {
      user.watchlist.push({ movieId });
    }

    await user.save();
    res.json({ success: true, inWatchlist: index === -1 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

// Edit movie (GET)
router.get('/editMovie/:id', checkAuth, checkAdmin, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) return res.status(404).send("Movie not found");
    res.render('editMovie', { movie, user: req.session.user });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Edit movie (POST)
router.post('/editMovie/:id', checkAuth, checkAdmin,
  upload.fields([{ name: "thumbnail", maxCount: 1 }, { name: "video", maxCount: 1 }]),
  async (req, res) => {
    try {
      const movie = await Movie.findById(req.params.id);
      if (!movie) return res.status(404).send("Movie not found");

      movie.title = req.body.title;
      movie.description = req.body.description;

      if (req.files["thumbnail"]?.[0]) {
        movie.thumbnail = "/uploads/thumbnails/" + req.files["thumbnail"][0].filename;
      }
      if (req.files["video"]?.[0]) {
        movie.video = "/uploads/videos/" + req.files["video"][0].filename;
      }

      await movie.save();
      res.redirect('/dashboard');
    } catch (err) {
      console.error(err);
      const movie = await Movie.findById(req.params.id);
      res.render('editMovie', { error: "Failed to update movie", movie, user: req.session.user });
    }
  }
);

// Delete movie
router.post('/deleteMovie/:id', checkAuth, checkAdmin, async (req, res) => {
  try {
    await Movie.findByIdAndDelete(req.params.id);
    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Account page
router.get('/accounts', checkAuth, (req, res) => {
  const success = req.query.success;
  res.render('accounts', { user: req.session.user, success });
});


// Update password
router.post('/accounts', checkAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    const user = await User.findById(req.session.user._id);
    if (!user) return res.status(404).send("User not found");

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).send("Current password incorrect");

    if (newPassword !== confirmPassword) return res.status(400).send("New passwords do not match");

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    // Redirect with success query
    res.redirect('/accounts?success=1');
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});


// ================= Reports =================
router.get('/reports', checkAuth, checkAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const allUsers = await User.find({}, 'watchHistory');
    const watchMap = {};

    allUsers.forEach(user => {
      user.watchHistory.forEach(entry => {
        const id = entry.movieId.toString();
        watchMap[id] = (watchMap[id] || 0) + 1;
      });
    });

    let reportArray = Object.keys(watchMap).map(movieId => ({
      movieId,
      watchCount: watchMap[movieId]
    }));
    reportArray.sort((a, b) => b.watchCount - a.watchCount);

    const totalPages = Math.ceil(reportArray.length / limit);
    const paginated = reportArray.slice(skip, skip + limit);

    const reportData = await Promise.all(
      paginated.map(async item => {
        const movie = await Movie.findById(item.movieId);
        return {
          title: movie ? movie.title : 'Unknown Movie',
          watchCount: item.watchCount
        };
      })
    );

    res.render('reports', { reportData, currentPage: page, totalPages, user: req.session.user });
  } catch (err) {
    console.error(err);
    res.render('reports', { reportData: [], currentPage: 1, totalPages: 1, error: 'Failed to fetch reports.', user: req.session.user });
  }
});


// User management (admin only)
router.get('/users', checkAuth, checkAdmin, async (req, res) => {
  try {
    const searchQuery = req.query.search || "";
    const currentPage = parseInt(req.query.page) || 1;
    const limit = 5; // users per page
    const skip = (currentPage - 1) * limit;

    let query = {};
    if (searchQuery) {
      query = {
        $or: [
          { username: { $regex: searchQuery, $options: "i" } },
          { email: { $regex: searchQuery, $options: "i" } }
        ]
      };
    }

    const totalUsers = await User.countDocuments(query);
    const totalPages = Math.ceil(totalUsers / limit);

    const users = await User.find(query)
      .select("username email is_admin is_blocked")
      .skip(skip)
      .limit(limit);

    res.render('users', { 
      users, 
      user: req.session.user, 
      searchQuery, 
      currentPage, 
      totalPages 
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error loading users");
  }
});



// Toggle block/unblock

router.post('/users/toggleBlock/:id', checkAuth, checkAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    // Toggle block status
    user.is_blocked = !user.is_blocked;
    await user.save();

    res.json({ success: true, is_blocked: user.is_blocked });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});




// View history
// View Watch History (for a specific user)
router.get('/viewhistory/:userId', checkAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).populate('watchHistory.movieId');

    if (!user) {
      return res.status(404).render('404', { url: req.originalUrl });
    }

    // Format watch history
    const watchHistory = user.watchHistory.map(entry => ({
      title: entry.movieId ? entry.movieId.title : "Unknown Movie",
      watchedAt: entry.watchedAt,
      status: entry.status || "In Progress"
    }));

    res.render('viewhistory', {
      user,
      watchHistory,
      totalWatched: watchHistory.length
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching watch history");
  }
});


// Download history
router.get('/users/download/:userId', checkAuth, checkAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).populate('watchHistory.movieId');
    if (!user) return res.status(404).send("User not found");

    const history = user.watchHistory.map(item => ({
      title: item.movieId ? item.movieId.title : "Unknown",
      watchedAt: item.watchedAt,
      status: item.status || "Completed"
    }));

    res.setHeader("Content-Disposition", "attachment; filename=watch_history.json");
    res.json(history);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error downloading history");
  }
});

module.exports = router;
