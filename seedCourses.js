const mongoose = require('mongoose');
require('dotenv').config();
const Course = require('./models/Course');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {});
    console.log('MongoDB connected for seeding');

    const courses = [
      {
        code: 'CS101',
        title: 'Introduction to Programming',
        instructor: 'Dr. A',
        schedule: 'Mon-Wed 10:00-11:00',
        credits: 3,
        seatsLeft: 30
      },
      {
        code: 'CS202',
        title: 'Data Structures',
        instructor: 'Dr. B',
        schedule: 'Tue-Thu 14:00-15:30',
        credits: 4,
        seatsLeft: 25
      },
      {
        code: 'CS303',
        title: 'Database Systems',
        instructor: 'Dr. C',
        schedule: 'Fri 09:00-12:00',
        credits: 3,
        seatsLeft: 20
      }
    ];

    await Course.deleteMany({});
    await Course.insertMany(courses);
    console.log('Courses seeded');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
