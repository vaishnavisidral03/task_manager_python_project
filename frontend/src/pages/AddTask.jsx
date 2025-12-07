import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksAPI } from '../api/api';

const AddTask = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
      await tasksAPI.addTask(formData);
      navigate('/tasks');
    } catch (err) {
      const errorMessage = err.message || 'Failed to create task';
      setError(errorMessage);
      
      // If session expired, redirect to login
      if (errorMessage.includes('Session expired') || errorMessage.includes('Please login')) {
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-custom">
      <div className="card-custom">
        <h2 className="text-center mb-4" style={{ color: '#667eea' }}>
          ➕ Add New Task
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
              {loading ? 'Creating...' : 'Create Task'}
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

export default AddTask;


