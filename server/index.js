const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

// MongoDB connection
const MONGO_URI = 'mongodb://localhost:27017/speech-therapy'; // <-- Replace with your MongoDB URI if needed
mongoose.connect(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error('MongoDB connection error:', err));
const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require('./routes/auth');
const feedbackRoutes = require('./routes/feedback');
const patientsRoutes = require('./routes/patients');
const progressReportsRoutes = require('./routes/progressReports');
const sessionsRoutes = require('./routes/sessions');
const therapistsRoutes = require('./routes/therapists');
const therapyPlansRoutes = require('./routes/therapyPlans');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/patients', patientsRoutes);
app.use('/api/progress-reports', progressReportsRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/therapists', therapistsRoutes);
app.use('/api/therapy-plans', therapyPlansRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.send('Speech Therapy Platform API');
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
