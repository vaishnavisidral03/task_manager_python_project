import React, { useState, useEffect } from 'react';
import { tasksAPI } from '../api/api';
import Loader from '../components/Loader';

const AdminTaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const data = await tasksAPI.getAllTasks();
      setTasks(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch tasks. You may not have admin permissions.');
    } finally {
      setLoading(false);
    }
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
        <h2 className="mb-4" style={{ color: '#667eea' }}>
          👨‍💼 Admin - All Tasks
        </h2>

        {error && (
          <div className="alert alert-danger alert-custom" role="alert">
            {error}
          </div>
        )}

        {tasks.length === 0 ? (
          <div className="text-center py-5">
            <p className="text-muted">No tasks found in the system.</p>
          </div>
        ) : (
          <div>
            <div className="mb-3">
              <strong>Total Tasks: {tasks.length}</strong>
            </div>
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`task-card ${getStatusBadgeClass(task.status)}`}
              >
                <div className="d-flex justify-content-between align-items-start">
                  <div style={{ flex: 1 }}>
                    <h5 className="mb-2">{task.title}</h5>
                    <p className="text-muted mb-2">{task.description}</p>
                    <div className="d-flex align-items-center gap-3 flex-wrap">
                      <span
                        className={`status-badge ${getStatusBadgeClass(task.status)}`}
                      >
                        {task.status}
                      </span>
                      <small className="text-muted">
                        User: {task.user_email || task.user_username || task.user || 'Unknown'}
                      </small>
                      <small className="text-muted">
                        Created: {formatDate(task.created_at)}
                      </small>
                    </div>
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

export default AdminTaskList;

