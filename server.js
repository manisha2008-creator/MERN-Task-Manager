
require('dotenv').config();

const cors = require('cors');
const express = require('express');
const connectDB = require('./db');
const Task = require('./models/Task');
const authMiddleware = require('./middleware/authMiddleware');
const authRoutes = require('./routes/authRoutes');
const noteRoutes = require('./routes/noteRoutes');
const path = require('path');
const uploadRoutes = require('./routes/uploadRoutes');


const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/upload', uploadRoutes);

// Authentication and Notes routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

// Protected profile route
app.get('/api/auth/profile', authMiddleware, (req, res) => {
    res.json({
        message: 'Access granted!',
        user: req.user
    });
});

// Welcome route
app.get('/', (req, res) => {
    res.send('Welcome to My To-Do API!');
});

// Get all tasks belonging to logged-in user
app.get('/tasks', authMiddleware, async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add a task
app.post('/tasks', authMiddleware, async (req, res) => {
    try {
        const task = await Task.create({
            title: req.body.title,
            user: req.user.id
        });

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update a task
app.put('/tasks/:id', authMiddleware, async (req, res) => {
    try {
        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            {
                title: req.body.title,
                completed: req.body.completed
            },
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Delete a task
app.delete('/tasks/:id', authMiddleware, async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                message: 'Task not found'
            });
        }

        res.json({
            message: 'Task deleted successfully'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Connect database and start server
connectDB().then(() => {
    app.listen(3000, () => {
        console.log('Server running on port 3000');
    });
});
