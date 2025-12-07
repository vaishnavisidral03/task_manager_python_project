import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { tasksAPI } from '../api/api';
import Loader from '../components/Loader';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const fetchTasks = async (status = null, search = null) => {
    try {
      setLoading(true);
      const data = await tasksAPI.getTasksWithFilters(status, search);
      setTasks(data);
      setError('');
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch tasks';
      setError(errorMessage);
      
      // If session expired, redirect to login
      if (errorMessage.includes('Session expired') || errorMessage.includes('Please login')) {
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks(statusFilter || null, searchQuery || null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, searchQuery]);

  const handleDelete = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    try {
      await tasksAPI.deleteTask(taskId);
      // Refresh the task list
      fetchTasks(statusFilter || null, searchQuery || null);
    } catch (err) {
      const errorMessage = err.message || 'Failed to delete task';
      setError(errorMessage);
    }
  };

  const handleEdit = (taskId) => {
    navigate(`/edit-task/${taskId}`);
  };

  const getStatusBadgeClass = (status) => {
    const statusMap = {
      pending: 'pending',
      'in-progress': 'in-progress',
      done: 'done',
    };
    return statusMap[status] || 'pending';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="container-custom">
        <Loader />
      </div>
    );
  }

  return (
    <div className="container-custom">
      <div className="card-custom card-large">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 style={{ color: '#667eea' }}>📋 My Tasks</h2>
          <Link to="/add-task" className="btn btn-custom" style={{ width: 'auto' }}>
            + Add Task
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger alert-custom" role="alert">
            {error}
          </div>
        )}

        {/* Filters and Search */}
        <div className="row mb-4">
          <div className="col-md-6 mb-3 mb-md-0">
            <label htmlFor="statusFilter" className="form-label">
              Filter by Status
            </label>
            <select
              className="form-select form-control-custom"
              id="statusFilter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Completed</option>
            </select>
          </div>
          <div className="col-md-6">
            <label htmlFor="searchQuery" className="form-label">
              Search Tasks
            </label>
            <input
              type="text"
              className="form-control form-control-custom"
              id="searchQuery"
              placeholder="Search by title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {tasks.length === 0 ? (
          <div className="text-center py-5">
            <p className="text-muted">No tasks found. Create your first task!</p>
            <Link to="/add-task" className="btn btn-custom mt-3" style={{ width: 'auto' }}>
              Create Task
            </Link>
          </div>
        ) : (
          <div>
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`task-card ${getStatusBadgeClass(task.status)}`}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div style={{ flex: 1 }}>
                    <h5 className="mb-2">{task.title}</h5>
                    <p className="text-muted mb-2">{task.description}</p>
                    <div className="d-flex align-items-center gap-3">
                      <span
                        className={`status-badge ${getStatusBadgeClass(task.status)}`}
                      >
                        {task.status}
                      </span>
                      <small className="text-muted">
                        Created: {formatDate(task.created_at)}
                      </small>
                    </div>
                  </div>
                  <div className="d-flex gap-2 ms-3">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => handleEdit(task.id)}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(task.id)}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskList;


