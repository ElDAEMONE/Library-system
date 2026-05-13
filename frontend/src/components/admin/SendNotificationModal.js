import React, { useState } from 'react';
import { adminAPI } from '../../services/api';

const SendNotificationModal = ({ user, onSuccess, onClose }) => {
  // If user is null → broadcast mode
  const isBroadcast = !user;

  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'INFO',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) {
      setError('Title and message are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (isBroadcast) {
        await adminAPI.broadcastNotification(form);
      } else {
        await adminAPI.sendNotification({ ...form, userId: user.id });
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send notification.');
    } finally {
      setLoading(false);
    }
  };

  const typeColors = {
    INFO: '#2563eb',
    SUCCESS: '#16a34a',
    WARNING: '#d97706',
    ERROR: '#dc2626',
  };

  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 460 }}>
        <div className="modal-header">
          <h2 className="modal-title">
            {isBroadcast
              ? '📢 Broadcast Notification to All Users'
              : `🔔 Send Notification to ${user?.firstName}`}
          </h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && <div className="alert alert-error">{error}</div>}

            {isBroadcast && (
              <div className="alert alert-info" style={{ marginBottom: 16 }}>
                📢 This notification will be sent to <strong>all users</strong> in the system.
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Notification Type</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {['INFO', 'SUCCESS', 'WARNING', 'ERROR'].map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setForm({ ...form, type: t })}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 6,
                      border: `2px solid ${typeColors[t]}`,
                      background: form.type === t ? typeColors[t] : 'white',
                      color: form.type === t ? 'white' : typeColors[t],
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {t === 'INFO' ? 'ℹ️' : t === 'SUCCESS' ? '✅'
                      : t === 'WARNING' ? '⚠️' : '❌'} {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Title *</label>
              <input
                type="text"
                name="title"
                className="form-input"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Book Due Soon"
                maxLength={100}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea
                name="message"
                className="form-input"
                value={form.message}
                onChange={handleChange}
                placeholder="Write your notification message here..."
                rows={4}
                style={{ resize: 'vertical' }}
                maxLength={500}
                required
              />
              <div style={{ fontSize: '0.75rem', color: '#9ca3af',
                            textAlign: 'right', marginTop: 4 }}>
                {form.message.length}/500
              </div>
            </div>

            {/* Preview */}
            {(form.title || form.message) && (
              <div style={{
                background: '#f9fafb', border: '1px solid #e5e7eb',
                borderRadius: 8, padding: 12, marginTop: 4
              }}>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af',
                              marginBottom: 8, fontWeight: 600 }}>
                  PREVIEW
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <span style={{ fontSize: '1.1rem' }}>
                    {form.type === 'INFO' ? 'ℹ️' : form.type === 'SUCCESS' ? '✅'
                      : form.type === 'WARNING' ? '⚠️' : '❌'}
                  </span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>
                      {form.title || 'Title...'}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: 2 }}>
                      {form.message || 'Message...'}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary"
                    onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Sending...'
                : isBroadcast ? '📢 Broadcast to All' : '🔔 Send Notification'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SendNotificationModal;
