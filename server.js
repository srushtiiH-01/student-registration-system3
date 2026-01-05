const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Course = require('./models/Course');

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Connect to MongoDB Atlas
const uri = process.env.MONGODB_URI;
mongoose
  .connect(uri, {})
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.get('/', (req, res) => {
  res.redirect('/login');
});

app.get('/register', (req, res) => {
  res.render('register');
});

app.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) {
      return res.send('User already exists, please login.');
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, email, phone, password: hashed });
    await user.save();
    res.send('Registration successful. <a href="/login">Go to login</a>');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error during registration.');
  }
});

app.get('/login', (req, res) => {
  res.render('login');
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.send('Invalid email or password.');
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.send('Invalid email or password.');
    }
    // For simplicity, store user email in query param (no sessions)
    res.redirect(`/dashboard?email=${encodeURIComponent(email)}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error during login.');
  }
});

app.get('/dashboard', async (req, res) => {
  const { email } = req.query;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.redirect('/login');
    }
    const courses = await Course.find();
    res.render('dashboard', { user, courses });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error loading dashboard.');
  }
});

// Single-course enroll (optional)
app.post('/enroll', async (req, res) => {
  const { email, courseId } = req.body;
  try {
    const user = await User.findOne({ email });
    const course = await Course.findById(courseId);
    if (!user || !course) {
      return res.status(400).send('Invalid user or course.');
    }
    if (course.seatsLeft <= 0) {
      return res.send('No seats left for this course.');
    }
    course.seatsLeft -= 1;
    await course.save();
    res.send('Enrolled successfully.');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error during enrollment.');
  }
});

// Multiple-course enroll for the new attractive dashboard
app.post('/enroll-multiple', async (req, res) => {
  const { email } = req.body;
  let courseIds = req.body.courseIds;

  // Nothing selected
  if (!courseIds) {
    return res.send(
      'No courses selected. <a href="/dashboard?email=' +
      encodeURIComponent(email) +
      '">Go back</a>'
    );
  }

  // If courseIds is an object like { '0': 'id1', '1': 'id2' }, convert to array
  if (typeof courseIds === 'object' && !Array.isArray(courseIds)) {
    courseIds = Object.values(courseIds);
  }

  // If single string, wrap in array
  if (!Array.isArray(courseIds)) {
    courseIds = [courseIds];
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.redirect('/login');
    }

    for (const id of courseIds) {
      if (!id) continue;
      const course = await Course.findById(id);
      if (course && course.seatsLeft > 0) {
        course.seatsLeft -= 1;
        await course.save();
      }
    }

    res.send(
      'Enrollment successful for selected courses. <a href="/dashboard?email=' +
      encodeURIComponent(email) +
      '">Back to dashboard</a>'
    );
  } catch (err) {
    console.error(err);
    res.status(500).send('Error during enrollment.');
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
