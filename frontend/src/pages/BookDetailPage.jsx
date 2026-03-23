import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import BookFormModal from '../components/BookFormModal';
import toast from 'react-hot-toast';

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchBook();
  }, [id]);

  const fetchBook = async () => {
    try {
      const res = await api.get(`/books/${id}`);
      setBook(res.data.data);
    } catch {
      toast.error('Book not found');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    try {
      await api.put(`/books/${id}`, data);
      toast.success('Book updated!');
      fetchBook();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update');
      throw err;
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    try {
      await api.delete(`/books/${id}`);
      toast.success('Book deleted!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleReserve = async () => {
    try {
      await api.post(`/loans/reserve/${id}`, { type: 'reservation' });
      toast.success('Book reserved!');
      fetchBook();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reserve');
    }
  };

  if (loading) return <div className="loading-container"><div className="spinner" /></div>;
  if (!book) return null;

  return (
    <div className="detail-page">
      <Link to="/" className="back-link">← Back to Books</Link>

      <div className="detail-card">
        <div className="detail-header">
          <div className="detail-icon">📖</div>
          <div>
            <h1>{book.title}</h1>
            <p className="detail-author">by {book.author}</p>
          </div>
          <span className={`status-badge large ${book.status}`}>
            {book.status === 'available' ? '✅ Available' : '📌 Reserved'}
          </span>
        </div>

        <div className="detail-info">
          <div className="info-item">
            <span className="info-label">Publication Year</span>
            <span className="info-value">{book.year}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Status</span>
            <span className="info-value capitalize">{book.status}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Added</span>
            <span className="info-value">{new Date(book.createdAt).toLocaleDateString()}</span>
          </div>
          <div className="info-item">
            <span className="info-label">Last Updated</span>
            <span className="info-value">{new Date(book.updatedAt).toLocaleDateString()}</span>
          </div>
        </div>

        {isAuthenticated && (
          <div className="detail-actions">
            <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
              ✏️ Edit
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              🗑️ Delete
            </button>
            {book.status === 'available' && (
              <button className="btn btn-success" onClick={handleReserve}>
                📋 Reserve
              </button>
            )}
          </div>
        )}
      </div>

      <BookFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleUpdate}
        book={book}
      />
    </div>
  );
}
