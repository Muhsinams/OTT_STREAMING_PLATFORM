var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const mongoose = require('mongoose');
const cors = require("cors");
const session = require("express-session");

var app = express();  

// Routers

var indexRouter = require('./routes/index');

var apiRouter = require('./routes/api');

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// session middleware
app.use(
  session({
    secret: "yourSecretKey",
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }, // set true if using HTTPS
  })
);

// Allow all origins (CORS)
app.use(cors({
  origin: "http://localhost:3001",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true
}));

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/my_db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// Use routers
app.use('/', indexRouter);

app.use('/api', apiRouter);





// catch 404 and forward to error handler
// catch 404 and forward to error handler
// app.use(function(req, res, next) {
//   res.status(404);
//   try {
//     // Try rendering custom 404 page if it exists
//     res.render('404', { url: req.originalUrl });
//   } catch (err) {
//     // Fallback to plain text if 404.ejs is missing
//     res.send(`404 - Page not found: ${req.originalUrl}`);
//   }
// });


// error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error'); // Make sure you have views/error.ejs
});

module.exports = app;
