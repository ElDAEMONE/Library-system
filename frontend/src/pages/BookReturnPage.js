import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import { fineAPI } from '../services/api';

const BookReturnPage = () => {
  const navigate = useNavigate();

  // ── Return by ISBN state ──────────────────────────────────────
  const [isbn, setIsbn] = useState('');
  const [searching, setSearching] = useState(false);
  const [fineData, setFineData] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [actionLoading, setActionLoading] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [actionDone, setActionDone] = useState(false);

  // ── Add/Edit Fine modal state ─────────────────────────────────
  const [showFineModal, setShowFineModal] = useState(false);
  const [fineForm, setFineForm] = useState({ amount: '', reason: '' });
  const [fineModalLoading, setFineModalLoading] = useState('');
  const [fineModalMsg, setFineModalMsg] = useState({ type: '', text: '' });

  // ── Search by email state ─────────────────────────────────────
  const [emailSearch, setEmailSearch] = useState('');
  const [emailSearching, setEmailSearching] = useState(false);
  const [emailFines, setEmailFines] = useState(null);
  const [emailSearchError, setEmailSearchError] = useState('');
  const [payingFineId, setPayingFineId] = useState(null);

  // ── ISBN search ───────────────────────────────────────────────
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!isbn.trim()) return;
    setSearching(true);
    setSearchError('');
    setFineData(null);
    setSuccessMsg('');
    setActionDone(false);
    try {
      const res = await fineAPI.returnBook(isbn.trim());
      setFineData(res.data.data);
    } catch (err) {
      setSearchError(err.response?.data?.message || 'No active borrow record found for this ISBN.');
    } finally {
      setSearching(false);
    }
  };

  // ── Return decision (Pay / Waive / Return without pay) ────────
  const handleDecision = async (action, label) => {
    if (!fineData) return;
    setActionLoading(action);
    try {
      await fineAPI.updateFineDecision(fineData.fineId, action);
      setSuccessMsg(`✅ ${label} — updated successfully!`);
      setActionDone(true);
    } catch (err) {
      setSearchError(err.response?.data?.message || 'Action failed. Please try again.');
    } finally {
      setActionLoading('');
    }
  };

  const handleReset = () => {
    setIsbn('');
    setFineData(null);
    setSearchError('');
    setSuccessMsg('');
    setActionDone(false);
  };

  // ── Add/Edit Fine modal ───────────────────────────────────────
  const openFineModal = () => {
    setFineForm({ amount: '', reason: '' });
    setFineModalMsg({ type: '', text: '' });
    setShowFineModal(true);
  };

  const handleFineSubmit = async (payNow) => {
    if (!fineForm.amount || isNaN(fineForm.amount) || Number(fineForm.amount) <= 0) {
      setFineModalMsg({ type: 'error', text: 'Please enter a valid amount.' });
      return;
    }
    if (!fineData?.userId) {
      setFineModalMsg({ type: 'error', text: 'No borrower found. Search a book first.' });
      return;
    }
    const key = payNow ? 'pay_now' : 'pay_later';
    setFineModalLoading(key);
    try {
      await fineAPI.createDamageFine({
        userId: fineData.userId,
        bookId: fineData.bookId || null,
        borrowRecordId: fineData.borrowRecordId || null,
        amount: Number(fineForm.amount),
        reason: fineForm.reason || 'Damage / Loss fine',
        payNow: payNow ? 'true' : 'false',
      });
      setFineModalMsg({
        type: 'success',
        text: payNow
          ? '✅ Fine added and marked as PAID.'
          : '✅ Fine added. Status set to PENDING — student can pay later.',
      });
    } catch (err) {
      setFineModalMsg({ type: 'error', text: err.response?.data?.message || 'Failed to add fine.' });
    } finally {
      setFineModalLoading('');
    }
  };

  // ── Search fines by email ─────────────────────────────────────
  const handleEmailSearch = async (e) => {
    e.preventDefault();
    if (!emailSearch.trim()) return;
    setEmailSearching(true);
    setEmailSearchError('');
    setEmailFines(null);
    try {
      const res = await fineAPI.searchFinesByEmail(emailSearch.trim());
      setEmailFines(res.data.data || []);
    } catch (err) {
      setEmailSearchError(err.response?.data?.message || 'No user found with that email.');
    } finally {
      setEmailSearching(false);
    }
  };

  const handlePayFine = async (fineId) => {
    setPayingFineId(fineId);
    try {
      await fineAPI.updateFineDecision(fineId, 'PAID');
      setEmailFines(prev => prev.map(f => f.fineId === fineId ? { ...f, fineStatus: 'PAID' } : f));
    } catch (err) {
      setEmailSearchError(err.response?.data?.message || 'Failed to update fine.');
    } finally {
      setPayingFineId(null);
    }
  };

  const isOverdue = fineData && fineData.amount > 0;

  const statusColor = (status) => {
    if (status === 'PAID') return { background: '#d1fae5', color: '#065f46' };
    if (status === 'WAIVED') return { background: '#e0e7ff', color: '#3730a3' };
    return { background: '#fef3c7', color: '#92400e' };
  };

  return (
    <div>
      <Navbar />
      <div className="page-container" style={{ maxWidth: 780 }}>

        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">📚 Book Returns</h1>
          <button className="btn btn-secondary" onClick={() => navigate('/admin/dashboard')}>
            ← Back to Dashboard
          </button>
        </div>

        {/* ── SECTION 1: Return by ISBN ── */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="card-title">🔍 Search by Book ISBN</div>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12 }}>
            <input
              type="text"
              className="form-input"
              placeholder="Enter ISBN (e.g. 978-0-13-235088-4)"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
              disabled={searching}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={searching || !isbn.trim()}
              style={{ whiteSpace: 'nowrap' }}
            >
              {searching ? 'Searching...' : 'Search'}
            </button>
          </form>
        </div>

        {searchError && <div className="alert alert-error">{searchError}</div>}

        {successMsg && (
          <div className="alert alert-success">
            {successMsg}
            <div style={{ marginTop: 12 }}>
              <button className="btn btn-primary btn-sm" onClick={handleReset}>
                Return Another Book
              </button>
            </div>
          </div>
        )}

        {fineData && !actionDone && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-title">📋 Borrow & Fine Details</div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'Book Title', value: fineData.bookTitle || '—' },
                { label: 'ISBN', value: fineData.isbn || '—' },
                { label: 'Borrower', value: fineData.studentName || '—' },
                { label: 'Student Email', value: fineData.studentEmail || '—' },
                { label: 'Borrow Date', value: fineData.borrowDate || '—' },
                { label: 'Due Date', value: fineData.dueDate || '—' },
                { label: 'Overdue Days', value: fineData.overdueDays ?? '0' },
                { label: 'Fine Type', value: fineData.fineType || '—' },
              ].map(item => (
                <div key={item.label} style={{ background: '#f9fafb', borderRadius: 8, padding: '10px 14px' }}>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: 3 }}>{item.label}</div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e3a5f' }}>{item.value}</div>
                </div>
              ))}
            </div>

            {/* Fine amount */}
            <div style={{
              background: isOverdue ? '#fef3c7' : '#d1fae5',
              border: `2px solid ${isOverdue ? '#d97706' : '#10b981'}`,
              borderRadius: 10, padding: '16px 20px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: 20,
            }}>
              <div>
                <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                  {isOverdue ? '⚠️ Overdue Fine Amount' : '✅ No Overdue Fine'}
                </div>
                <div style={{ fontSize: '1.8rem', fontWeight: 700, color: isOverdue ? '#92400e' : '#065f46' }}>
                  Rs. {fineData.amount?.toFixed(2) ?? '0.00'}
                </div>
              </div>
              <div style={{ fontSize: '2.5rem', opacity: 0.4 }}>{isOverdue ? '💸' : '🎉'}</div>
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn btn-success"
                disabled={!!actionLoading}
                onClick={() => handleDecision('PAID', 'Fine Paid')}
                style={{ flex: 1, justifyContent: 'center', padding: '11px' }}
              >
                {actionLoading === 'PAID' ? 'Processing...' : '💳 Pay Fine'}
              </button>
              <button
                className="btn btn-secondary"
                disabled={!!actionLoading}
                onClick={() => handleDecision('WAIVED', 'Fine Waived')}
                style={{ flex: 1, justifyContent: 'center', padding: '11px' }}
              >
                {actionLoading === 'WAIVED' ? 'Processing...' : '🙌 Waive Fine'}
              </button>
              <button
                className="btn btn-outline"
                disabled={!!actionLoading}
                onClick={() => handleDecision('PENDING', 'Returned without payment')}
                style={{ flex: 1, justifyContent: 'center', padding: '11px' }}
              >
                {actionLoading === 'PENDING' ? 'Processing...' : '📦 Return Without Pay'}
              </button>
              <button
                className="btn"
                disabled={!!actionLoading}
                onClick={openFineModal}
                style={{ flex: 1, justifyContent: 'center', padding: '11px',
                         background: '#7c3aed', color: 'white' }}
              >
                ✏️ Add / Edit Fine
              </button>
            </div>
          </div>
        )}

        {/* ── SECTION 2: Search Fine by Email ── */}
        <div className="card">
          <div className="card-title">🔎 Search Fine by Student Email</div>
          <form onSubmit={handleEmailSearch} style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
            <input
              type="email"
              className="form-input"
              placeholder="Enter student email address"
              value={emailSearch}
              onChange={(e) => setEmailSearch(e.target.value)}
              disabled={emailSearching}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={emailSearching || !emailSearch.trim()}
              style={{ whiteSpace: 'nowrap' }}
            >
              {emailSearching ? 'Searching...' : 'Search'}
            </button>
          </form>

          {emailSearchError && <div className="alert alert-error">{emailSearchError}</div>}

          {emailFines !== null && (
            emailFines.length === 0 ? (
              <p style={{ color: '#6b7280', textAlign: 'center', padding: '20px 0' }}>
                No fines found for this student.
              </p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Fine ID</th>
                      <th>Book</th>
                      <th>Type</th>
                      <th>Amount (Rs.)</th>
                      <th>Reason</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emailFines.map(f => (
                      <tr key={f.fineId}>
                        <td style={{ color: '#9ca3af' }}>#{f.fineId}</td>
                        <td>{f.bookTitle || '—'}</td>
                        <td>{f.fineType}</td>
                        <td style={{ fontWeight: 600 }}>{f.amount?.toFixed(2)}</td>
                        <td style={{ fontSize: '0.82rem', color: '#6b7280' }}>{f.reason || '—'}</td>
                        <td>
                          <span style={{
                            ...statusColor(f.fineStatus),
                            padding: '3px 10px', borderRadius: 20,
                            fontSize: '0.75rem', fontWeight: 600,
                          }}>
                            {f.fineStatus}
                          </span>
                        </td>
                        <td>
                          {f.fineStatus === 'PENDING' ? (
                            <button
                              className="btn btn-sm btn-success"
                              disabled={payingFineId === f.fineId}
                              onClick={() => handlePayFine(f.fineId)}
                            >
                              {payingFineId === f.fineId ? '...' : '💳 Pay'}
                            </button>
                          ) : (
                            <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>
      </div>

      {/* ── Add/Edit Fine Modal ── */}
      {showFineModal && (
        <div className="modal-overlay" onClick={() => setShowFineModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="modal-header">
              <span className="modal-title">✏️ Add / Edit Fine</span>
              <button className="modal-close" onClick={() => setShowFineModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {fineData && (
                <div style={{ background: '#f0f4f8', borderRadius: 8, padding: '10px 14px', marginBottom: 16 }}>
                  <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Adding fine for</div>
                  <div style={{ fontWeight: 600, color: '#1e3a5f' }}>
                    {fineData.studentName} — {fineData.studentEmail}
                  </div>
                </div>
              )}

              {fineModalMsg.text && (
                <div className={`alert alert-${fineModalMsg.type}`} style={{ marginBottom: 16 }}>
                  {fineModalMsg.text}
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Fine Amount (Rs.) *</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g. 5000"
                  min="1"
                  value={fineForm.amount}
                  onChange={e => setFineForm({ ...fineForm, amount: e.target.value })}
                  disabled={!!fineModalLoading}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Lost book, Heavy damage"
                  value={fineForm.reason}
                  onChange={e => setFineForm({ ...fineForm, reason: e.target.value })}
                  disabled={!!fineModalLoading}
                />
              </div>
            </div>
            <div className="modal-footer" style={{ gap: 10 }}>
              <button
                className="btn btn-success"
                disabled={!!fineModalLoading}
                onClick={() => handleFineSubmit(true)}
              >
                {fineModalLoading === 'pay_now' ? 'Processing...' : '💳 Pay Now'}
              </button>
              <button
                className="btn btn-secondary"
                disabled={!!fineModalLoading}
                onClick={() => handleFineSubmit(false)}
              >
                {fineModalLoading === 'pay_later' ? 'Processing...' : '🕐 Pay Later'}
              </button>
              <button className="btn btn-outline" onClick={() => setShowFineModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BookReturnPage;
