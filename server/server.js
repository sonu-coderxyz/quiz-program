const express = require('express');
const path = require('path');
const quizRoutes = require('./routes/quizRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// API routes
app.use('/api/quiz', quizRoutes);

// Serve the frontend (client/) as static files
app.use(express.static(path.join(__dirname, '..', 'client')));

// Fallback: send index.html for the root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Quiz server running at http://localhost:${PORT}`);
});
