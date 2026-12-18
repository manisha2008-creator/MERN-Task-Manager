

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editTitle, setEditTitle] = useState('');

    const [selectedImage, setSelectedImage] = useState(null);
    const [preview, setPreview] = useState('');
    const [uploadedImage, setUploadedImage] = useState('');
    const [uploading, setUploading] = useState(false);

    // Task filter
    const [filter, setFilter] = useState('all');

    const navigate = useNavigate();

    const getHeaders = () => ({
        Authorization: `Bearer ${localStorage.getItem('token')}`
    });

    const fetchTasks = async () => {
        try {
            const response = await API.get('/tasks', {
                headers: getHeaders()
            });
            setTasks(response.data);
        } catch (error) {
            console.error(error);
            alert('Unable to fetch tasks. Please login again.');
        }
    };

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            navigate('/');
            return;
        }
        fetchTasks();
    }, []);

    const addTask = async (e) => {
        e.preventDefault();

        try {
            await API.post('/tasks', { title }, {
                headers: getHeaders()
            });
            setTitle('');
            fetchTasks();
        } catch (error) {
            alert(error.response?.data?.message || 'Unable to add task');
        }
    };

    const updateTask = async (id) => {
        try {
            await API.put(`/tasks/${id}`, {
                title: editTitle
            }, {
                headers: getHeaders()
            });

            setEditingId(null);
            setEditTitle('');
            fetchTasks();
        } catch (error) {
            alert('Unable to update task');
        }
    };

    const toggleCompleted = async (task) => {
        try {
            await API.put(`/tasks/${task._id}`, {
                title: task.title,
                completed: !task.completed
            }, {
                headers: getHeaders()
            });
            fetchTasks();
        } catch (error) {
            alert('Unable to update task status');
        }
    };

    const deleteTask = async (id) => {
        try {
            await API.delete(`/tasks/${id}`, {
                headers: getHeaders()
            });
            fetchTasks();
        } catch (error) {
            alert('Unable to delete task');
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file');
            e.target.value = '';
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('Image must be smaller than 5 MB');
            e.target.value = '';
            return;
        }

        setSelectedImage(file);
        setPreview(URL.createObjectURL(file));
    };

    const uploadImage = async () => {
        if (!selectedImage) {
            alert('Please select an image first');
            return;
        }

        const formData = new FormData();
        formData.append('image', selectedImage);

        try {
            setUploading(true);

            const response = await API.post('/api/upload', formData, {
                headers: getHeaders()
            });

            setUploadedImage(
                `http://localhost:3000${response.data.imageUrl}`
            );

            alert('Image uploaded successfully!');
            setSelectedImage(null);
            setPreview('');
        } catch (error) {
            alert(error.response?.data?.message || 'Image upload failed');
        } finally {
            setUploading(false);
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    // Filter tasks based on selected category
    const filteredTasks = tasks.filter((task) => {
        if (filter === 'completed') return task.completed;
        if (filter === 'pending') return !task.completed;
        return true;
    });

    return (
        <div style={{ padding: '25px' }}>
            <h1>My Task Manager</h1>
            <button onClick={logout}>Logout</button>

            <hr />

            <h2>Upload Image</h2>

            <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
            />

            {preview && (
                <div>
                    <h3>Image Preview</h3>
                    <img
                        src={preview}
                        alt="Selected preview"
                        style={{ width: '200px', margin: '10px 0' }}
                    />
                </div>
            )}

            <button onClick={uploadImage} disabled={!selectedImage || uploading}>
                {uploading ? 'Uploading...' : 'Upload Image'}
            </button>

            {uploadedImage && (
                <div>
                    <h3>Uploaded Image</h3>
                    <img
                        src={uploadedImage}
                        alt="Uploaded"
                        style={{ width: '200px', margin: '10px 0' }}
                    />
                </div>
            )}

            <hr />

            <h2>Add Task</h2>

            <form onSubmit={addTask}>
                <input
                    type="text"
                    placeholder="Enter a task"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                />
                <button type="submit">Add Task</button>
            </form>

            <h2>My Tasks</h2>

            {/* Task Filter Buttons */}
            <div style={{ marginBottom: '15px' }}>
                <button onClick={() => setFilter('all')}>
                    All
                </button>

                <button onClick={() => setFilter('pending')}>
                    Pending
                </button>

                <button onClick={() => setFilter('completed')}>
                    Completed
                </button>
            </div>

            {filteredTasks.length === 0 && (
                <p>No {filter === 'all' ? '' : filter} tasks found.</p>
            )}

            {filteredTasks.map((task) => (
                <div key={task._id} style={{ margin: '12px 0' }}>
                    {editingId === task._id ? (
                        <>
                            <input
                                value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)}
                            />
                            <button onClick={() => updateTask(task._id)}>
                                Save
                            </button>
                            <button onClick={() => setEditingId(null)}>
                                Cancel
                            </button>
                        </>
                    ) : (
                        <>
                            <input
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => toggleCompleted(task)}
                            />

                            <span style={{
                                textDecoration: task.completed
                                    ? 'line-through'
                                    : 'none'
                            }}>
                                {task.title}
                            </span>

                            <button onClick={() => {
                                setEditingId(task._id);
                                setEditTitle(task.title);
                            }}>
                                Edit
                            </button>

                            <button onClick={() => deleteTask(task._id)}>
                                Delete
                            </button>
                        </>
                    )}
                </div>
            ))}
        </div>
    );
}

export default Dashboard;
