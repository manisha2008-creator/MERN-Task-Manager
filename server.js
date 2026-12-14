require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const express = require('express');
const connectDB = require('./db');
const Task = require('./models/Task');
const authMiddleware = require('./middleware/authMiddleware');
const noteRoutes = require('./routes/noteRoutes');

const app = express();

app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);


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

// Get all tasks
app.get('/tasks', async (req, res) => {
    try {
        const tasks = await Task.find();
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add a task
app.post('/tasks', async (req, res) => {
    try {
        const task = await Task.create({
            title: req.body.title
        });
        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Update a task
app.put('/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


app.delete('/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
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
