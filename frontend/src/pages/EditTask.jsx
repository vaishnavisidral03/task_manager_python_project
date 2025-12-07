import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { tasksAPI } from '../api/api';
import Loader from '../components/Loader';

const EditTask = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingTask, setLoadingTask] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTask();
  }, [id]);

  const fetchTask = async () => {
    try {
      setLoadingTask(true);
      const tasks = await tasksAPI.getTasks();
      const task = tasks.find((t) => t.id === parseInt(id));
      
      if (!task) {
        setError('Task not found');
        setTimeout(() => {
          navigate('/tasks');
        }, 2000);
        return;
      }

      setFormData({
        title: task.title,
        description: task.description,
        status: task.status,
      });
      setError('');
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch task';
      setError(errorMessage);
      
      if (errorMessage.includes('Session expired') || errorMessage.includes('Please login')) {
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } finally {
      setLoadingTask(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await tasksAPI.updateTask(id, formData);
      navigate('/tasks');
    } catch (err) {
      const errorMessage = err.message || 'Failed to update task';
      setError(errorMessage);
      
      if (errorMessage.includes('Session expired') || errorMessage.includes('Please login')) {
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loadingTask) {
    return (
      <div className="container-custom">
        <Loader />
      </div>
    );
  }

  return (
    <div className="container-custom">
      <div className="card-custom">
        <h2 className="text-center mb-4" style={{ color: '#667eea' }}>
          ✏️ Edit Task
        </h2>
        {error && (
          <div className="alert alert-danger alert-custom" role="alert">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="title" className="form-label">
              Title
            </label>
            <input
              type="text"
              className="form-control form-control-custom"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              placeholder="Enter task title"
              maxLength={255}
            />
          </div>
          <div className="mb-3">
            <label htmlFor="description" className="form-label">
              Description
            </label>
            <textarea
              className="form-control form-control-custom"
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Enter task description"
              rows="4"
              maxLength={255}
            />
          </div>
          <div className="mb-4">
            <label htmlFor="status" className="form-label">
              Status
            </label>
            <select
              className="form-select form-control-custom"
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>
          <div className="d-flex gap-2">
            <button
              type="submit"
              className="btn btn-custom"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Update Task'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate('/tasks')}
              style={{ width: 'auto' }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTask;

