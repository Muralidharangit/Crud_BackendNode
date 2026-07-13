import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api/table';

function App() {
  // --- States ---
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Current action targets
  const [editingRecord, setEditingRecord] = useState(null); // null if creating, record object if editing
  const [deletingRecordId, setDeletingRecordId] = useState(null);
  const [deletingRecordName, setDeletingRecordName] = useState('');

  // Form inputs state
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formAge, setFormAge] = useState('');
  const [formCourse, setFormCourse] = useState('');
  const [formCity, setFormCity] = useState('');

  // Notifications State
  const [toasts, setToasts] = useState([]);

  // Theme State
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  // --- Effects ---
  useEffect(() => {
    // Initial theme set
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    fetchRecords();
  }, []);

  // --- API Calls ---
  const fetchRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_BASE_URL);
      if (!res.ok) throw new Error('Could not retrieve data from the database.');
      const data = await res.json();
      setRecords(data);
    } catch (err) {
      setError(err.message || 'Database connection error.');
      addToast('Error', err.message || 'Failed to load records', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecord = async (e) => {
    e.preventDefault();
    
    const name = formName.trim();
    const email = formEmail.trim();
    const age = Number(formAge);
    const course = formCourse.trim();
    const city = formCity.trim();

    if (!name || !email || isNaN(age) || age <= 0 || !course || !city) {
      addToast('Validation Warning', 'Please fill out all fields correctly.', 'error');
      return;
    }

    const payload = { name, email, age, course, city };
    const isEditing = !!editingRecord;
    const url = isEditing ? `${API_BASE_URL}/${editingRecord._id}` : API_BASE_URL;
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Error saving record.');
      }

      const savedData = await res.json();

      if (isEditing) {
        setRecords(records.map(r => r._id === editingRecord._id ? savedData : r));
        addToast('Record Updated', `"${name}" updated successfully.`, 'success');
      } else {
        setRecords([savedData, ...records]);
        addToast('Record Created', `"${name}" added successfully.`, 'success');
      }

      closeFormModal();
    } catch (err) {
      addToast('Error Saving', err.message || 'Action failed.', 'error');
    }
  };

  const handleDeleteRecord = async () => {
    if (!deletingRecordId) return;

    try {
      const res = await fetch(`${API_BASE_URL}/${deletingRecordId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to delete record.');
      }

      setRecords(records.filter(r => r._id !== deletingRecordId));
      addToast('Record Deleted', 'The record was removed successfully.', 'success');
      closeDeleteModal();
    } catch (err) {
      addToast('Delete Failed', err.message || 'Failed to remove the record.', 'error');
    }
  };

  // --- Handlers & Helpers ---
  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    addToast('Theme Switched', `Active style mode is now ${nextTheme}.`, 'info');
  };

  const openAddModal = () => {
    setEditingRecord(null);
    setFormName('');
    setFormEmail('');
    setFormAge('');
    setFormCourse('');
    setFormCity('');
    setIsFormModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    setFormName(record.name);
    setFormEmail(record.email);
    setFormAge(record.age);
    setFormCourse(record.course);
    setFormCity(record.city);
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingRecord(null);
  };

  const openDeleteModal = (id, name) => {
    setDeletingRecordId(id);
    setDeletingRecordName(name);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDeletingRecordId(null);
    setDeletingRecordName('');
  };

  // Toast System
  const addToast = (title, message, type = 'success') => {
    const id = Date.now();
    const newToast = { id, title, message, type };
    setToasts(prev => [...prev, newToast]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Stats Counters
  const totalCount = records.length;
  const uniqueCities = new Set(records.map(r => r.city.toLowerCase().trim())).size;

  // Search filter implementation
  const filteredRecords = records.filter(record => 
    record.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    record.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
    record.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {/* Toast notifications container */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type} show`}>
            <span className="toast-icon">
              {t.type === 'success' && <i className="fa-solid fa-circle-check"></i>}
              {t.type === 'error' && <i className="fa-solid fa-circle-exclamation"></i>}
              {t.type === 'info' && <i className="fa-solid fa-circle-info"></i>}
            </span>
            <div className="toast-body">
              <div className="toast-title">{t.title}</div>
              <div className="toast-message">{t.message}</div>
            </div>
            <button className="toast-close" onClick={() => removeToast(t.id)}>&times;</button>
          </div>
        ))}
      </div>

      {/* Main dashboard frame */}
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div className="header-left">
            <div className="logo-area">
              <span className="logo-icon"><i className="fa-solid fa-feather-pointed"></i></span>
              <h1>PostFlow</h1>
            </div>
            <p className="subtitle">Database Administration CRUD Portal</p>
          </div>
          <div className="header-right">
            <button id="theme-toggle" className="btn-icon" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? (
                <i className="fa-solid fa-sun icon-sun"></i>
              ) : (
                <i className="fa-solid fa-moon icon-moon"></i>
              )}
            </button>
          </div>
        </header>

        {/* Statistics Cards */}
        <section className="stats-section">
          <div className="stat-card">
            <div className="stat-icon-wrapper blue">
              <i className="fa-solid fa-users"></i>
            </div>
            <div className="stat-info">
              <span className="stat-label">Total Records</span>
              <h3>{loading ? '...' : totalCount}</h3>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrapper green">
              <i className="fa-solid fa-city"></i>
            </div>
            <div className="stat-info">
              <span className="stat-label">Unique Cities</span>
              <h3>{loading ? '...' : uniqueCities}</h3>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrapper purple">
              <i className="fa-solid fa-database"></i>
            </div>
            <div className="stat-info">
              <span className="stat-label">Connected Collection</span>
              <h3>table01</h3>
            </div>
          </div>
        </section>

        {/* Main Content Area */}
        <main className="main-content">
          <div className="action-bar">
            <div className="search-wrapper">
              <i className="fa-solid fa-magnifying-glass search-icon"></i>
              <input 
                type="text" 
                placeholder="Search by name, email, course or city..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>
            
            <button className="btn btn-primary" onClick={openAddModal}>
              <i className="fa-solid fa-plus"></i> Add New Record
            </button>
          </div>

          {/* Table Container */}
          <div className="table-container card">
            {loading ? (
              // Loading skeletons
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Course</th>
                    <th>City</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array(4).fill(0).map((_, i) => (
                    <tr key={i} className="skeleton-row">
                      <td><div className="skeleton-pulse skeleton-text"></div></td>
                      <td><div className="skeleton-pulse skeleton-text"></div></td>
                      <td><div className="skeleton-pulse skeleton-text short"></div></td>
                      <td><div className="skeleton-pulse skeleton-text"></div></td>
                      <td><div className="skeleton-pulse skeleton-text short"></div></td>
                      <td className="text-right">
                        <div className="row-actions" style={{ opacity: 0.3 }}>
                          <div className="btn-action"></div>
                          <div className="btn-action"></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : error ? (
              // Error Connection state
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--danger)' }}>
                <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '2.5rem', marginBottom: '1rem', display: 'block' }}></i>
                <strong>Connection Failed</strong>
                <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{error}</p>
                <button className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }} onClick={fetchRecords}>Retry Connection</button>
              </div>
            ) : filteredRecords.length === 0 ? (
              // Empty State
              <div className="empty-state-container">
                <div className="empty-icon"><i className="fa-solid fa-folder-open"></i></div>
                <h3>No records found</h3>
                <p>
                  {searchQuery 
                    ? `No records match your search criteria "${searchQuery}".`
                    : 'There are no records in the table01 collection. Add your first record!'}
                </p>
                {!searchQuery && (
                  <button className="btn btn-primary btn-sm" onClick={openAddModal}>Create First Record</button>
                )}
              </div>
            ) : (
              // Renders Records
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Age</th>
                    <th>Course</th>
                    <th>City</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map(record => (
                    <tr key={record._id}>
                      <td>
                        <div className="post-title-cell" style={{ fontWeight: '600' }} title={record.name}>{record.name}</div>
                      </td>
                      <td>
                        <div>{record.email}</div>
                      </td>
                      <td>
                        <div>{record.age}</div>
                      </td>
                      <td>
                        <div>{record.course}</div>
                      </td>
                      <td>
                        <div className="post-date-cell">{record.city}</div>
                      </td>
                      <td className="text-right">
                        <div className="row-actions">
                          <button className="btn-action edit" onClick={() => openEditModal(record)} aria-label="Edit record">
                            <i className="fa-solid fa-pencil"></i>
                          </button>
                          <button className="btn-action delete" onClick={() => openDeleteModal(record._id, record.name)} aria-label="Delete record">
                            <i className="fa-solid fa-trash-can"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </main>

        <footer className="dashboard-footer-info" style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '1rem' }}>
          <p>&copy; 2026 PostFlow Admin. Connected to MongoDB & Express.</p>
        </footer>
      </div>

      {/* Save Record Form Modal overlay */}
      <div className={`modal-overlay ${isFormModalOpen ? 'open' : ''}`}>
        <div className="modal-content card">
          <div className="modal-header">
            <h2>{editingRecord ? 'Edit Record' : 'Create New Record'}</h2>
            <button className="btn-close-modal" onClick={closeFormModal}>&times;</button>
          </div>
          
          <form className="post-form-layout" onSubmit={handleSaveRecord}>
            <div className="form-group">
              <label htmlFor="record-name">Full Name</label>
              <input 
                type="text" 
                id="record-name"
                required 
                placeholder="Enter full name..."
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="record-email">Email Address</label>
              <input 
                type="email" 
                id="record-email"
                required 
                placeholder="Enter email address..."
                value={formEmail}
                onChange={(e) => setFormEmail(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="record-age">Age</label>
              <input 
                type="number" 
                id="record-age"
                required 
                min="1"
                placeholder="Enter age..."
                value={formAge}
                onChange={(e) => setFormAge(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="record-course">Course Name</label>
              <input 
                type="text" 
                id="record-course"
                required 
                placeholder="e.g. MERN Stack, Python, Web Dev..."
                value={formCourse}
                onChange={(e) => setFormCourse(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="record-city">City</label>
              <input 
                type="text" 
                id="record-city"
                required 
                placeholder="Enter city location..."
                value={formCity}
                onChange={(e) => setFormCity(e.target.value)}
              />
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeFormModal}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Record</button>
            </div>
          </form>
        </div>
      </div>

      {/* Delete Confirmation Modal Overlay */}
      <div className={`modal-overlay delete-overlay ${isDeleteModalOpen ? 'open' : ''}`}>
        <div className="modal-content card delete-content">
          <div className="delete-icon-warning">
            <i className="fa-solid fa-triangle-exclamation"></i>
          </div>
          <h2>Delete Record</h2>
          <p>Are you sure you want to delete this record? This action is permanent and cannot be undone.</p>
          <div className="delete-info-details">"{deletingRecordName}"</div>
          
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={closeDeleteModal}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={handleDeleteRecord}>Yes, Delete Record</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
