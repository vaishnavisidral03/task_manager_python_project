import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({
    old_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [passwordLoading, setPasswordLoading] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await userAPI.getProfile();
      setProfile(data);
      setError('');
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch profile';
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

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (passwordData.new_password !== passwordData.confirm_password) {
      setError('New passwords do not match');
      return;
    }

    if (passwordData.new_password.length < 8) {
      setError('New password must be at least 8 characters long');
      return;
    }

    try {
      setPasswordLoading(true);
      await userAPI.changePassword(passwordData.old_password, passwordData.new_password);
      setSuccess('Password changed successfully!');
      setPasswordData({
        old_password: '',
        new_password: '',
        confirm_password: '',
      });
      setShowPasswordForm(false);
    } catch (err) {
      const errorMessage = err.message || 'Failed to change password';
      setError(errorMessage);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleName = () => {
    if (profile?.is_superuser) return 'Superuser';
    if (profile?.is_staff) return 'Admin';
    return 'User';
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
      <div className="card-custom">
        <h2 className="text-center mb-4" style={{ color: '#667eea' }}>
          👤 User Profile
        </h2>

        {error && (
          <div className="alert alert-danger alert-custom" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success alert-custom" role="alert">
            {success}
          </div>
        )}

        {profile && (
          <div>
            <div className="mb-4">
              <h4 className="mb-3">User Information</h4>
              <div className="mb-3">
                <strong>Username:</strong>
                <p className="text-muted">{profile.username}</p>
              </div>
              <div className="mb-3">
                <strong>Email:</strong>
                <p className="text-muted">{profile.email}</p>
              </div>
              <div className="mb-3">
                <strong>Role:</strong>
                <p className="text-muted">{getRoleName()}</p>
              </div>
              <div className="mb-3">
                <strong>Total Tasks:</strong>
                <p className="text-muted">{profile.task_count}</p>
              </div>
            </div>

            <div className="mb-4">
              <h4 className="mb-3">Actions</h4>
              <div className="d-flex flex-column gap-2">
                <button
                  className="btn btn-outline-primary"
                  onClick={() => setShowPasswordForm(!showPasswordForm)}
                >
                  {showPasswordForm ? 'Cancel Password Change' : 'Change Password'}
                </button>
                <button
                  className="btn btn-outline-danger"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </div>

            {showPasswordForm && (
              <div className="mt-4 p-3 border rounded">
                <h5 className="mb-3">Change Password</h5>
                <form onSubmit={handlePasswordSubmit}>
                  <div className="mb-3">
                    <label htmlFor="old_password" className="form-label">
                      Old Password
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-custom"
                      id="old_password"
                      name="old_password"
                      value={passwordData.old_password}
                      onChange={handlePasswordChange}
                      required
                      placeholder="Enter old password"
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="new_password" className="form-label">
                      New Password
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-custom"
                      id="new_password"
                      name="new_password"
                      value={passwordData.new_password}
                      onChange={handlePasswordChange}
                      required
                      placeholder="Enter new password (min 8 characters)"
                      minLength={8}
                    />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="confirm_password" className="form-label">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      className="form-control form-control-custom"
                      id="confirm_password"
                      name="confirm_password"
                      value={passwordData.confirm_password}
                      onChange={handlePasswordChange}
                      required
                      placeholder="Confirm new password"
                      minLength={8}
                    />
                  </div>
                  <button
                    type="submit"
                    className="btn btn-custom"
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? 'Changing...' : 'Change Password'}
                  </button>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;

