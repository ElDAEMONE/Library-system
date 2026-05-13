import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import { adminAPI } from '../services/api';
import UserFormModal from '../components/admin/UserFormModal';
import ConfirmDeleteModal from '../components/admin/ConfirmDeleteModal';
import SendNotificationModal from '../components/admin/SendNotificationModal';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Search/filter
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, statsRes] = await Promise.all([
        adminAPI.getAllUsers(),
        adminAPI.getStats(),
      ]);
      setUsers(usersRes.data.data || []);
      setStats(statsRes.data.data || {});
    } catch (_) {
      setError('Failed to load data. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  // ── Filter users ──────────────────────────────────────────────
  const filteredUsers = users.filter(u => {
    const matchSearch =
      `${u.firstName} ${u.lastName} ${u.email} ${u.studentId || ''}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  // ── CRUD handlers ─────────────────────────────────────────────
  const handleCreateSuccess = (newUser) => {
    setUsers(prev => [newUser, ...prev]);
    setShowCreateModal(false);
    showSuccess(`User "${newUser.firstName} ${newUser.lastName}" created!`);
  };

  const handleEditSuccess = (updated) => {
    setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
    setShowEditModal(false);
    showSuccess('User updated successfully!');
  };

  const handleDeleteConfirm = async () => {
    try {
      await adminAPI.deleteUser(selectedUser.id);
      setUsers(prev => prev.filter(u => u.id !== selectedUser.id));
      setShowDeleteModal(false);
      showSuccess(`User "${selectedUser.firstName}" deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed.');
    }
  };

  return (
    <div>
      <Navbar />
      <div className="page-container">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">🛡️ Admin Dashboard</h1>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            ＋ Add New User
          </button>
        </div>

        {/* Messages */}
        {error && <div className="alert alert-error">{error}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-number">{stats.totalUsers ?? '—'}</div>
            <div className="stat-label">Total Users</div>
          </div>
          <div className="stat-card green">
            <div className="stat-number">{stats.activeUsers ?? '—'}</div>
            <div className="stat-label">Active Users</div>
          </div>
          <div className="stat-card purple">
            <div className="stat-number">{stats.adminCount ?? '—'}</div>
            <div className="stat-label">Admins</div>
          </div>
          <div className="stat-card orange">
            <div className="stat-number">{stats.userCount ?? '—'}</div>
            <div className="stat-label">Normal Users</div>
          </div>
        </div>

        {/* Broadcast notification button */}
        <div style={{ marginBottom: 16, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            className="btn btn-secondary"
            onClick={() => { setSelectedUser(null); setShowNotifModal(true); }}
          >
            📢 Broadcast Notification to All
          </button>
          <button
            className="btn btn-success"
            onClick={() => navigate('/admin/book-returns')}
          >
            📚 Book Returns
          </button>
        </div>

        {/* Search & Filter */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="form-input"
            style={{ maxWidth: 300 }}
            placeholder="🔍 Search by name, email, student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            style={{ maxWidth: 160 }}
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admins</option>
            <option value="USER">Users</option>
          </select>
          <span style={{ alignSelf: 'center', color: '#6b7280', fontSize: '0.875rem' }}>
            {filteredUsers.length} result{filteredUsers.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="loading-screen" style={{ height: 200 }}>Loading users...</div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Student ID</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ textAlign: 'center', color: '#9ca3af',
                                             padding: '32px' }}>
                      No users found
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u, idx) => (
                    <tr key={u.id}>
                      <td style={{ color: '#9ca3af' }}>{idx + 1}</td>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {u.firstName} {u.lastName}
                        </div>
                      </td>
                      <td style={{ fontSize: '0.85rem' }}>{u.email}</td>
                      <td>{u.studentId || '—'}</td>
                      <td>{u.phoneNumber || '—'}</td>
                      <td>
                        <span className={`badge badge-${u.role.toLowerCase()}`}>
                          {u.role}
                        </span>
                      </td>
                      <td>
                        <span className={`badge badge-${u.status.toLowerCase()}`}>
                          {u.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString('en-GB')
                          : '—'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {/* Edit */}
                          <button
                            className="btn btn-sm btn-outline"
                            onClick={() => { setSelectedUser(u); setShowEditModal(true); }}
                          >
                            ✏️
                          </button>
                          {/* Notify */}
                          <button
                            className="btn btn-sm"
                            style={{ background: '#7c3aed', color: 'white' }}
                            onClick={() => { setSelectedUser(u); setShowNotifModal(true); }}
                          >
                            🔔
                          </button>
                          {/* Delete */}
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => { setSelectedUser(u); setShowDeleteModal(true); }}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateModal && (
        <UserFormModal
          mode="create"
          onSuccess={handleCreateSuccess}
          onClose={() => setShowCreateModal(false)}
        />
      )}

      {showEditModal && selectedUser && (
        <UserFormModal
          mode="edit"
          user={selectedUser}
          onSuccess={handleEditSuccess}
          onClose={() => setShowEditModal(false)}
        />
      )}

      {showDeleteModal && selectedUser && (
        <ConfirmDeleteModal
          user={selectedUser}
          onConfirm={handleDeleteConfirm}
          onClose={() => setShowDeleteModal(false)}
        />
      )}

      {showNotifModal && (
        <SendNotificationModal
          user={selectedUser}   // null = broadcast
          onClose={() => { setShowNotifModal(false); setSelectedUser(null); }}
          onSuccess={() => showSuccess('Notification sent!')}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
