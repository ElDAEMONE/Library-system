import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { userAPI } from '../services/api';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await userAPI.getMyProfile();
      const data = res.data.data;
      setProfile(data);
      setForm({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phoneNumber: data.phoneNumber || '',
        studentId: data.studentId || '',
      });
    } catch (_) {
      setMessage({ type: 'error', text: 'Failed to load profile.' });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await userAPI.updateMyProfile(form);
      setProfile(res.data.data);
      setEditMode(false);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Update failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditMode(false);
    setForm({
      firstName: profile.firstName || '',
      lastName: profile.lastName || '',
      phoneNumber: profile.phoneNumber || '',
      studentId: profile.studentId || '',
    });
    setMessage({ type: '', text: '' });
  };

  if (loading) return (
    <div>
      <Navbar />
      <div className="loading-screen">Loading profile...</div>
    </div>
  );

  return (
    <div>
      <Navbar />
      <div className="page-container" style={{ maxWidth: 700 }}>
        <div className="page-header">
          <h1 className="page-title">👤 My Profile</h1>
          {!editMode && (
            <button className="btn btn-primary" onClick={() => setEditMode(true)}>
              ✏️ Edit Profile
            </button>
          )}
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        <div className="card">
          {/* Avatar */}
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'linear-gradient(135deg, #1e3a5f, #2563eb)',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2rem', color: 'white', fontWeight: 700
            }}>
              {profile?.firstName?.[0]?.toUpperCase()}{profile?.lastName?.[0]?.toUpperCase()}
            </div>
            <div style={{ marginTop: 10 }}>
              <span className={`badge badge-${profile?.role?.toLowerCase()}`}>
                {profile?.role}
              </span>
              <span className={`badge badge-${profile?.status?.toLowerCase()}`}
                    style={{ marginLeft: 8 }}>
                {profile?.status}
              </span>
            </div>
          </div>

          {/* Non-editable info */}
          <div style={{ background: '#f9fafb', borderRadius: 8, padding: '12px 16px',
                        marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between',
                          marginBottom: 8 }}>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Email</span>
              <span style={{ fontWeight: 500 }}>{profile?.email}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between',
                          marginBottom: 8 }}>
              <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>Member Since</span>
              <span style={{ fontWeight: 500 }}>
                {profile?.createdAt
                  ? new Date(profile.createdAt).toLocaleDateString('en-US',
                      { year: 'numeric', month: 'long', day: 'numeric' })
                  : 'N/A'}
              </span>
            </div>
          </div>

          {/* Editable fields */}
          {editMode ? (
            <form onSubmit={handleSave}>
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
                  />
                </div>
              </div>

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

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : '💾 Save Changes'}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'First Name', value: profile?.firstName },
                { label: 'Last Name', value: profile?.lastName },
                { label: 'Student ID', value: profile?.studentId || '—' },
                { label: 'Phone Number', value: profile?.phoneNumber || '—' },
              ].map(item => (
                <div key={item.label}
                  style={{ display: 'flex', justifyContent: 'space-between',
                           borderBottom: '1px solid #f3f4f6', paddingBottom: 10 }}>
                  <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>{item.label}</span>
                  <span style={{ fontWeight: 500 }}>{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
