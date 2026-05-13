import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const UserDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotif, setLoadingNotif] = useState(true);

  const [showFines, setShowFines] = useState(false);
  const [fines, setFines] = useState([]);
  const [loadingFines, setLoadingFines] = useState(false);
  const [finesError, setFinesError] = useState('');
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchNotifications();
    // fetch fresh profile so fineAmount is up to date
    userAPI.getMyProfile().then(res => setProfile(res.data.data)).catch(() => {});
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await userAPI.getMyNotifications();
      const data = res.data.data || [];
      setNotifications(data.slice(0, 5));
      setUnreadCount(data.filter(n => !n.read).length);
    } catch (_) {}
    finally { setLoadingNotif(false); }
  };

  const handleToggleFines = async () => {
    if (showFines) { setShowFines(false); return; }
    setShowFines(true);
    setLoadingFines(true);
    setFinesError('');
    try {
      const res = await userAPI.getMyFines();
      setFines(res.data.data || []);
    } catch (_) {
      setFinesError('Failed to load fines.');
    } finally {
      setLoadingFines(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await userAPI.markAsRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (_) {}
  };

  const getTypeIcon = (type) => {
    const map = { SUCCESS: '✅', WARNING: '⚠️', ERROR: '❌', INFO: 'ℹ️' };
    return map[type] || 'ℹ️';
  };

  return (
    <div>
      <Navbar />
      <div className="page-container">
        {/* Welcome banner */}
        <div style={{
          background: 'linear-gradient(135deg, #1e3a5f, #2563eb)',
          borderRadius: 12, padding: '28px 32px', marginBottom: 24,
          color: 'white'
        }}>
          <h1 style={{ fontSize: '1.6rem', marginBottom: 6 }}>
            Welcome back, {user?.firstName}! 👋
          </h1>
          <p style={{ opacity: 0.85 }}>
            Access your library services, manage your borrowings and profile.
          </p>
        </div>

        {/* Quick action cards */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          {[
            { icon: '📖', label: 'Browse Books', color: 'blue',
              desc: 'Search the library catalogue', action: () => {} },
            { icon: '📋', label: 'My Borrowings', color: 'green',
              desc: 'View & manage your borrowed books', action: () => {} },
            { icon: '🔖', label: 'Reservations', color: 'purple',
              desc: 'Check your book reservations', action: () => {} },
            { icon: '💰', label: 'My Fines', color: 'orange',
              desc: (profile?.fineAmount ?? user?.fineAmount) > 0
                ? `Outstanding: Rs. ${Number(profile?.fineAmount ?? user?.fineAmount).toFixed(2)}`
                : 'No outstanding fines',
              action: handleToggleFines },
          ].map((item) => (
            <div
              key={item.label}
              className={`stat-card ${item.color}`}
              style={{ cursor: 'pointer', textAlign: 'left' }}
              onClick={item.action}
            >
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>{item.icon}</div>
              <div style={{ fontWeight: 700, color: '#1e3a5f', marginBottom: 4 }}>
                {item.label}
              </div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{item.desc}</div>
            </div>
          ))}
        </div>

        {/* ── My Fines Panel ── */}
        {showFines && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-title">
              💰 My Fines
              {user?.fineAmount > 0 || profile?.fineAmount > 0 ? (
              <span style={{ marginLeft: 10, background: '#dc2626', color: 'white',
                             fontSize: '0.78rem', padding: '2px 10px',
                             borderRadius: 20, fontWeight: 700 }}>
                Rs. {Number(profile?.fineAmount ?? user?.fineAmount ?? 0).toFixed(2)} pending
              </span>
            ) : null}
            </div>

            {loadingFines && (
              <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Loading fines...</p>
            )}
            {finesError && <div className="alert alert-error">{finesError}</div>}

            {!loadingFines && !finesError && fines.length === 0 && (
              <div style={{ textAlign: 'center', padding: '24px 0', color: '#6b7280' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>🎉</div>
                <div>You have no outstanding fines.</div>
              </div>
            )}

            {!loadingFines && fines.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {fines.map(f => {
                  const isReturned = !!f.returnDate;
                  const isManual = f.fineType === 'MANUAL';

                  let statusLabel, statusColor, borderColor;
                  if (isManual) {
                    statusLabel = '📋 Damage / Loss Fine';
                    statusColor = '#7c3aed';
                    borderColor = '#7c3aed';
                  } else if (isReturned) {
                    statusLabel = '✅ Book Returned — Fine Pending Payment';
                    statusColor = '#d97706';
                    borderColor = '#d97706';
                  } else {
                    statusLabel = '⚠️ Book Overdue — Not Yet Returned';
                    statusColor = '#dc2626';
                    borderColor = '#dc2626';
                  }

                  return (
                    <div key={f.fineId} style={{
                      border: `1px solid #fde68a`,
                      borderLeft: `4px solid ${borderColor}`,
                      borderRadius: 8,
                      padding: '14px 16px',
                      background: '#fffbeb',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between',
                                   alignItems: 'flex-start', flexWrap: 'wrap', gap: 8 }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: '0.95rem',
                                       color: '#1e3a5f', marginBottom: 6 }}>
                            📖 {f.bookTitle || 'Unknown Book'}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: statusColor,
                                       fontWeight: 600, marginBottom: 6 }}>
                            {statusLabel}
                          </div>
                          <div style={{ fontSize: '0.82rem', color: '#6b7280',
                                       display: 'flex', flexDirection: 'column', gap: 3 }}>
                            {f.isbn && <span>ISBN: {f.isbn}</span>}
                            {f.borrowDate && <span>Borrowed: {f.borrowDate}</span>}
                            {f.dueDate && <span>Due date: {f.dueDate}</span>}
                            {!isReturned && !isManual && f.overdueDays > 0 && (
                              <span style={{ color: '#dc2626', fontWeight: 600 }}>
                                Overdue by {f.overdueDays} day{f.overdueDays !== 1 ? 's' : ''}
                              </span>
                            )}
                            {isReturned && (
                              <span>Returned on: {f.returnDate}</span>
                            )}
                            {isManual && f.reason && (
                              <span>Reason: {f.reason}</span>
                            )}
                          </div>
                        </div>
                        <div style={{ textAlign: 'right', minWidth: 100 }}>
                          <div style={{ fontSize: '1.4rem', fontWeight: 700, color: '#dc2626' }}>
                            Rs. {f.amount?.toFixed(2)}
                          </div>
                          <div style={{ fontSize: '0.72rem', color: '#9ca3af', marginTop: 2 }}>
                            PENDING
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div style={{ marginTop: 4, padding: '12px 16px',
                              background: '#fef2f2', borderRadius: 8,
                              display: 'flex', justifyContent: 'space-between',
                              alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, color: '#991b1b' }}>Total Outstanding</span>
                  <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#dc2626' }}>
                    Rs. {fines.reduce((sum, f) => sum + (f.amount || 0), 0).toFixed(2)}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Profile summary */}
          <div className="card">
            <div className="card-title">👤 My Profile</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { label: 'Name', value: `${user?.firstName} ${user?.lastName}` },
                { label: 'Email', value: user?.email },
                { label: 'Role', value: user?.role },
              ].map(item => (
                <div key={item.label}
                  style={{ display: 'flex', justifyContent: 'space-between',
                           borderBottom: '1px solid #f3f4f6', paddingBottom: 8 }}>
                  <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>{item.label}</span>
                  <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{item.value}</span>
                </div>
              ))}
              <button
                className="btn btn-primary btn-sm"
                onClick={() => navigate('/profile')}
                style={{ marginTop: 8, alignSelf: 'flex-start' }}
              >
                Edit Profile
              </button>
            </div>
          </div>

          {/* Recent notifications */}
          <div className="card">
            <div className="card-title">
              🔔 Recent Notifications
              {unreadCount > 0 && (
                <span style={{ marginLeft: 8, background: '#ef4444', color: 'white',
                               fontSize: '0.72rem', padding: '2px 8px', borderRadius: 10,
                               fontWeight: 700 }}>
                  {unreadCount} new
                </span>
              )}
            </div>
            {loadingNotif ? (
              <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>Loading...</p>
            ) : notifications.length === 0 ? (
              <p style={{ color: '#9ca3af', fontSize: '0.875rem', textAlign: 'center',
                          padding: '20px 0' }}>
                No notifications yet
              </p>
            ) : (
              notifications.map(n => (
                <div
                  key={n.id}
                  style={{
                    padding: '10px 0',
                    borderBottom: '1px solid #f3f4f6',
                    cursor: !n.read ? 'pointer' : 'default',
                    background: !n.read ? '#eff6ff' : 'transparent',
                    borderRadius: 6, paddingLeft: !n.read ? 8 : 0,
                  }}
                  onClick={() => !n.read && handleMarkAsRead(n.id)}
                >
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <span>{getTypeIcon(n.type)}</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{n.title}</div>
                      <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{n.message}</div>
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
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
