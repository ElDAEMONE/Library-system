import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';

const UserFormModal = ({ mode, user, onSuccess, onClose }) => {
  const isEdit = mode === 'edit';

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phoneNumber: '',
    studentId: '',
    role: 'USER',
    status: 'ACTIVE',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Pre-fill form when editing
  useEffect(() => {
    if (isEdit && user) {
      setForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        password: '',
        phoneNumber: user.phoneNumber || '',
        studentId: user.studentId || '',
        role: user.role || 'USER',
        status: user.status || 'ACTIVE',
      });
    }
  }, [isEdit, user]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let res;
      if (isEdit) {
        // For edit: exclude email and password (those don't change here)
        const { email, password, ...updateData } = form;
        res = await adminAPI.updateUser(user.id, updateData);
      } else {
        res = await adminAPI.createUser(form);
      }
      onSuccess(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">
            {isEdit ? `✏️ Edit User — ${user?.firstName}` : '➕ Create New User'}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  className="form-input"
                  value={form.firstName}
                  onChange={handleChange}
                  required
                  placeholder="Kasun"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  className="form-input"
                  value={form.lastName}
                  onChange={handleChange}
                  required
                  placeholder="Perera"
                />
              </div>
            </div>

            {/* Email only shown for create */}
            {!isEdit && (
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  className="form-input"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="user@example.com"
                />
              </div>
            )}

            {/* Password only for create */}
            {!isEdit && (
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input
                  type="password"
                  name="password"
                  className="form-input"
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="Min 6 characters"
                  minLength={6}
                />
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input
                  type="text"
                  name="studentId"
                  className="form-input"
                  value={form.studentId}
                  onChange={handleChange}
                  placeholder="IT21XXXXXX"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  name="phoneNumber"
                  className="form-input"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  placeholder="07X-XXXXXXX"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  name="role"
                  className="form-select"
                  value={form.role}
                  onChange={handleChange}
                >
                  <option value="USER">User</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>

              {isEdit && (
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select
                    name="status"
                    className="form-select"
                    value={form.status}
                    onChange={handleChange}
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading
                ? (isEdit ? 'Saving...' : 'Creating...')
                : (isEdit ? '💾 Save Changes' : '➕ Create User')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UserFormModal;
