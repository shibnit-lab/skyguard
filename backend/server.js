const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

console.log('Starting server...');
// Load environment variables
dotenv.config();
console.log('Env loaded');
const connectDB = require('./config/db');

// Connect to Database
console.log('Connecting to DB...');
connectDB();
console.log('DB connection initiated');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
console.log('Middleware setup');

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/assignments', require('./routes/assignmentRoutes'));
console.log('Routes setup');

app.get('/', (req, res) => {
    res.send('SkyGuard Aviation Health API is running...');
});

// Port Configuration
const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
});
