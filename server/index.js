require('dotenv').config();

const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const connectDB = require('./config/db');
const socketHandler = require('./socket/socketHandler');

// Routes
const authRoutes = require('./routes/authRoutes');
const quizRoutes = require('./routes/quizRoutes');
const profileRoutes = require('./routes/profileRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');

const app = express();
const server = http.createServer(app);

// Connect Database
connectDB();


// --------------------
// Security Middleware
// --------------------

app.use(helmet());


// --------------------
// CORS Configuration
// --------------------

const corsOptions = {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));


// Handle browser preflight requests
app.options('*', cors(corsOptions));


// --------------------
// Body Parsers
// --------------------

app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// --------------------
// Rate Limiting
// --------------------

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again after 15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false
});

app.use('/api/', limiter);


// --------------------
// API Routes
// --------------------

app.use('/api/auth', authRoutes);
app.use('/api/quiz', quizRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/leaderboard', leaderboardRoutes);


// --------------------
// Root API Check
// --------------------

app.get('/', (req, res) => {
    res.json({
        status: 'active',
        service: 'QuizArena Real-Time Server API'
    });
});


// --------------------
// 404 Handler
// --------------------

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Resource not found'
    });
});


// --------------------
// Error Handler
// --------------------

app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal Server Error'
    });
});


// --------------------
// Socket.IO Setup
// --------------------

const io = socketio(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

socketHandler(io);


// --------------------
// Start Server
// --------------------

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(
        `Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`
    );
});