const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const seedUsers = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/skillswap');
    console.log('Connected to MongoDB');

    // Clear existing users (optional)
    // await User.deleteMany({});

    // Create test users
    const testUsers = [
      {
        name: 'Alex Johnson',
        email: 'alex@example.com',
        password: await bcrypt.hash('password123', 10),
        bio: 'Frontend developer passionate about React and teaching.',
        skillsOffered: [
          { name: 'React', level: 'Expert' },
          { name: 'JavaScript', level: 'Expert' },
          { name: 'TypeScript', level: 'Intermediate' }
        ],
        skillsNeeded: [
          { name: 'Spanish', priority: 'High' },
          { name: 'Guitar', priority: 'Medium' }
        ],
        credits: 15,
        rating: 4.8,
        totalSessions: 24
      },
      {
        name: 'Maria Garcia',
        email: 'maria@example.com',
        password: await bcrypt.hash('password123', 10),
        bio: 'Native Spanish speaker and experienced language teacher.',
        skillsOffered: [
          { name: 'Spanish', level: 'Expert' },
          { name: 'Cooking', level: 'Intermediate' }
        ],
        skillsNeeded: [
          { name: 'JavaScript', priority: 'High' },
          { name: 'Web Design', priority: 'Medium' }
        ],
        credits: 12,
        rating: 4.9,
        totalSessions: 18
      },
      {
        name: 'David Chen',
        email: 'david@example.com',
        password: await bcrypt.hash('password123', 10),
        bio: 'Full-stack developer and AI enthusiast.',
        skillsOffered: [
          { name: 'Python', level: 'Expert' },
          { name: 'Machine Learning', level: 'Intermediate' },
          { name: 'Data Analysis', level: 'Expert' }
        ],
        skillsNeeded: [
          { name: 'Photography', priority: 'High' },
          { name: 'French', priority: 'Low' }
        ],
        credits: 20,
        rating: 4.7,
        totalSessions: 32
      },
      {
        name: 'Sarah Miller',
        email: 'sarah@example.com',
        password: await bcrypt.hash('password123', 10),
        bio: 'Graphic designer and UI/UX specialist.',
        skillsOffered: [
          { name: 'Design', level: 'Expert' },
          { name: 'Figma', level: 'Expert' },
          { name: 'Photoshop', level: 'Intermediate' }
        ],
        skillsNeeded: [
          { name: 'React', priority: 'High' },
          { name: 'Cooking', priority: 'Medium' }
        ],
        credits: 8,
        rating: 4.6,
        totalSessions: 15
      }
    ];

    for (const userData of testUsers) {
      const user = new User(userData);
      await user.save();
      console.log(`Created user: ${user.name}`);
    }

    console.log('✅ Test users seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding users:', error);
    process.exit(1);
  }
};

seedUsers();