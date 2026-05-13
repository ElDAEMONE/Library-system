import React from 'react';

const ConfirmDeleteModal = ({ user, onConfirm, onClose }) => {
  return (
    <div className="modal-overlay">
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <h2 className="modal-title">🗑️ Delete User</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12 }}>⚠️</div>
            <p className="confirm-text">
              Are you sure you want to delete the account of
            </p>
            <p style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1e3a5f',
                        marginBottom: 8 }}>
              {user?.firstName} {user?.lastName}
            </p>
            <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>{user?.email}</p>
            <p style={{ fontSize: '0.85rem', color: '#ef4444', marginTop: 12,
                        background: '#fee2e2', padding: '8px 12px', borderRadius: 6 }}>
              ⚠️ This action <strong>cannot be undone</strong>. All data associated
              with this user will be permanently deleted.
            </p>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Yes, Delete User
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
