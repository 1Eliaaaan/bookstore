import { useState, useEffect } from 'react';
import api from '../api/client';
import toast from 'react-hot-toast';

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchLoans();
  }, [statusFilter]);

  const fetchLoans = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const res = await api.get('/loans', { params });
      setLoans(res.data.data);
    } catch (err) {
      toast.error('Failed to load loans');
    } finally {
      setLoading(false);
    }
  };

  const handleReturn = async (loanId) => {
    try {
      await api.post(`/loans/return/${loanId}`);
      toast.success('Book returned successfully!');
      fetchLoans();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to return book');
    }
  };

  return (
    <div className="loans-page">
      <header className="page-header">
        <div>
          <h1>📋 My Loans & Reservations</h1>
          <p className="subtitle">Manage your book loans and reservations</p>
        </div>
      </header>

      <div className="filters-bar">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="filter-select"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="returned">Returned</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner" /></div>
      ) : loans.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📋</span>
          <h3>No loans found</h3>
          <p>You haven't borrowed or reserved any books yet</p>
        </div>
      ) : (
        <div className="loans-grid">
          {loans.map((loan) => (
            <div key={loan._id} className={`loan-card ${loan.status}`}>
              <div className="loan-card-header">
                <span className={`loan-type-badge ${loan.type}`}>
                  {loan.type === 'loan' ? '📖 Loan' : '📌 Reservation'}
                </span>
                <span className={`loan-status-badge ${loan.status}`}>
                  {loan.status}
                </span>
              </div>
              <div className="loan-card-body">
                <h3>{loan.book?.title || 'Unknown Book'}</h3>
                <p className="loan-author">{loan.book?.author || 'Unknown Author'}</p>
                <div className="loan-dates">
                  <span>📅 {new Date(loan.loanDate).toLocaleDateString()}</span>
                  {loan.returnDate && (
                    <span>↩️ {new Date(loan.returnDate).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              {loan.status === 'active' && (
                <div className="loan-card-footer">
                  <button
                    className="btn btn-primary btn-full"
                    onClick={() => handleReturn(loan._id)}
                  >
                    Return Book
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
