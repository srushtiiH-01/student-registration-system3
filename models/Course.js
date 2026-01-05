const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  code:       { type: String, required: true },
  title:      { type: String, required: true },
  instructor: { type: String, required: true },
  schedule:   { type: String, required: true },
  credits:    { type: Number, required: true },
  seatsLeft:  { type: Number, required: true }
});

module.exports = mongoose.model('Course', courseSchema);
