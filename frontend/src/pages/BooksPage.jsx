import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import BookFormModal from '../components/BookFormModal';
import toast from 'react-hot-toast';

export default function BooksPage() {
  const { isAuthenticated } = useAuth();
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.page,
        limit: pagination.limit,
        sortBy,
        order,
      };
      if (search) params.search = search;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get('/books', { params });
      setBooks(res.data.data);
      setPagination((prev) => ({ ...prev, ...res.data.pagination }));
    } catch (err) {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, statusFilter, sortBy, order]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setOrder('asc');
    }
  };

  const handleCreate = async (data) => {
    try {
      await api.post('/books', data);
      toast.success('Book created successfully!');
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create book');
      throw err;
    }
  };

  const handleUpdate = async (data) => {
    try {
      await api.put(`/books/${editingBook._id}`, data);
      toast.success('Book updated successfully!');
      setEditingBook(null);
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update book');
      throw err;
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this book?')) return;
    try {
      await api.delete(`/books/${id}`);
      toast.success('Book deleted!');
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete book');
    }
  };

  const handleReserve = async (bookId) => {
    try {
      await api.post(`/loans/reserve/${bookId}`, { type: 'reservation' });
      toast.success('Book reserved successfully!');
      fetchBooks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reserve book');
    }
  };

  const SortIcon = ({ field }) => {
    if (sortBy !== field) return <span className="sort-icon">↕</span>;
    return <span className="sort-icon active">{order === 'asc' ? '↑' : '↓'}</span>;
  };

  return (
    <div className="books-page">
      <header className="page-header">
        <div>
          <h1>📚 Book Collection</h1>
          
          <p className="subtitle">Browse, search, and manage your library</p>
        </div>
        {isAuthenticated && (
          <button className="btn btn-primary" onClick={() => { setEditingBook(null); setModalOpen(true); }}>
            + Add Book
          </button>
        )}
      </header>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search by title or author..."
            value={search}
            onChange={handleSearch}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
          className="filter-select"
        >
          <option value="">All Statuses</option>
          <option value="available">Available</option>
          <option value="reserved">Reserved</option>
        </select>
      </div>

      {/* Books Table */}
      {loading ? (
        <div className="loading-container"><div className="spinner" /></div>
      ) : books.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📖</span>
          <h3>No books found</h3>
          <p>Try adjusting your search or filters</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('title')} className="sortable">
                    Title <SortIcon field="title" />
                  </th>
                  <th onClick={() => handleSort('author')} className="sortable">
                    Author <SortIcon field="author" />
                  </th>
                  <th onClick={() => handleSort('year')} className="sortable">
                    Year <SortIcon field="year" />
                  </th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book._id}>
                    <td>
                      <Link to={`/books/${book._id}`} className="book-link">{book.title}</Link>
                    </td>
                    <td>{book.author}</td>
                    <td>{book.year}</td>
                    <td>
                      <span className={`status-badge ${book.status}`}>
                        {book.status === 'available' ? '✅ Available' : '📌 Reserved'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link to={`/books/${book._id}`} className="btn btn-ghost btn-sm">View</Link>
                        {isAuthenticated && (
                          <>
                            <button
                              className="btn btn-outline btn-sm"
                              onClick={() => { setEditingBook(book); setModalOpen(true); }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(book._id)}
                            >
                              Delete
                            </button>
                            {book.status === 'available' && (
                              <button
                                className="btn btn-success btn-sm"
                                onClick={() => handleReserve(book._id)}
                              >
                                Reserve
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>


          <div className="pagination">
            <button
              className="btn btn-ghost btn-sm"
              disabled={pagination.page <= 1}
              onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
            >
              ← Previous
            </button>
            <span className="page-info">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} books)
            </span>
            <button
              className="btn btn-ghost btn-sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
            >
              Next →
            </button>
          </div>
        </>
      )}

      <BookFormModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingBook(null); }}
        onSubmit={editingBook ? handleUpdate : handleCreate}
        book={editingBook}
      />
    </div>
  );
}
