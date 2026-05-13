import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userAPI } from '../../services/api';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  // Load notifications on mount
  useEffect(() => {
    fetchNotifications();
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await userAPI.getMyNotifications();
      const data = res.data.data || [];
      setNotifications(data.slice(0, 10)); // Show latest 10
      setUnreadCount(data.filter(n => !n.read).length);
    } catch (_) {}
  };

  const handleMarkAsRead = async (id) => {
    try {
      await userAPI.markAsRead(id);
      setNotifications(prev =>
        prev.map(n => n.id === id ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (_) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await userAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (_) {}
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleString('en-US', {
      month: 'short', day: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const getTypeColor = (type) => {
    const map = { SUCCESS: '#16a34a', WARNING: '#d97706', ERROR: '#dc2626', INFO: '#2563eb' };
    return map[type] || '#2563eb';
  };

  return (
    <nav className="navbar">
      {/* Brand */}
      <div className="navbar-brand">
        <span>📚</span>
        Library Management System
      </div>

      {/* Actions */}
      <div className="navbar-actions">
        {/* Notification Bell */}
        <div className="notif-bell-wrapper" ref={dropdownRef}>
          <button
            style={{ background: 'none', border: 'none', cursor: 'pointer',
                     color: 'white', fontSize: '1.4rem', position: 'relative',
                     padding: '4px' }}
            onClick={() => setShowDropdown(!showDropdown)}
            title="Notifications"
          >
            🔔
            {unreadCount > 0 && (
              <span className="notif-badge">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notification Dropdown */}
          {showDropdown && (
            <div className="notif-dropdown">
              <div className="notif-dropdown-header">
                <span>Notifications {unreadCount > 0 && `(${unreadCount} new)`}</span>
                {unreadCount > 0 && (
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={handleMarkAllRead}
                    style={{ fontSize: '0.72rem', padding: '3px 8px' }}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="notif-empty">No notifications yet</div>
              ) : (
                notifications.map(n => (
                  <div
                    key={n.id}
                    className={`notif-item ${!n.read ? 'unread' : ''}`}
                    onClick={() => !n.read && handleMarkAsRead(n.id)}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <span style={{ color: getTypeColor(n.type), fontSize: '0.9rem' }}>
                        {n.type === 'SUCCESS' ? '✅' : n.type === 'WARNING' ? '⚠️'
                          : n.type === 'ERROR' ? '❌' : 'ℹ️'}
                      </span>
                      <div style={{ flex: 1 }}>
                        <div className="notif-item-title">{n.title}</div>
                        <div className="notif-item-msg">{n.message}</div>
                        <div className="notif-item-time">{formatTime(n.createdAt)}</div>
                      </div>
                      {!n.read && (
                        <span style={{ width: 8, height: 8, borderRadius: '50%',
                                       background: '#2563eb', flexShrink: 0,
                                       marginTop: 4, display: 'block' }} />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* User info */}
        <span className="navbar-user">
          👤 {user?.firstName} {user?.lastName}
          {isAdmin() && (
            <span style={{ background: '#fbbf24', color: '#78350f', fontSize: '0.7rem',
                           padding: '2px 8px', borderRadius: '10px', marginLeft: 8,
                           fontWeight: 700 }}>
              ADMIN
            </span>
          )}
        </span>

        {/* Admin Dashboard link (only for admins) */}
        {isAdmin() && (
          <button
            className="btn btn-sm"
            style={{ background: '#fbbf24', color: '#78350f' }}
            onClick={() => navigate('/admin/dashboard')}
          >
            Admin Panel
          </button>
        )}

        {/* My Profile */}
        <button
          className="btn btn-sm btn-outline"
          style={{ color: 'white', borderColor: 'white' }}
          onClick={() => navigate('/profile')}
        >
          My Profile
        </button>

        {/* Logout */}
        <button className="btn btn-sm btn-danger" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
