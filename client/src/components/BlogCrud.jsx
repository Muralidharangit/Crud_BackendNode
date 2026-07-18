import { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api/blogs';

function BlogCrud({ addToast }) {
  // --- States ---
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  
  // Current action targets
  const [editingBlog, setEditingBlog] = useState(null); // null if creating, blog object if editing
  const [deletingBlogId, setDeletingBlogId] = useState(null);
  const [deletingBlogTitle, setDeletingBlogTitle] = useState('');

  // Form inputs state
  const [formId, setFormId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formParagraph, setFormParagraph] = useState('');

  // --- Effects ---
  useEffect(() => {
    fetchBlogs();
  }, []);

  // --- API Calls ---
  const fetchBlogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(API_BASE_URL);
      if (!res.ok) throw new Error('Could not retrieve blog data from the database.');
      const data = await res.json();
      setBlogs(data);
    } catch (err) {
      setError(err.message || 'Database connection error.');
      addToast('Error', err.message || 'Failed to load blogs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveBlog = async (e) => {
    e.preventDefault();
    
    const id = Number(formId);
    const title = formTitle.trim();
    const image = formImage.trim();
    const paragraph = formParagraph.trim();

    if (isNaN(id) || id <= 0 || !title || !image || !paragraph) {
      addToast('Validation Warning', 'Please fill out all fields correctly.', 'error');
      return;
    }

    const payload = { id, title, image, paragraph };
    const isEditing = !!editingBlog;
    const url = isEditing ? `${API_BASE_URL}/${editingBlog._id}` : API_BASE_URL;
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Error saving blog.');
      }

      const savedData = await res.json();

      if (isEditing) {
        setBlogs(blogs.map(b => b._id === editingBlog._id ? savedData : b));
        addToast('Blog Updated', `"${title}" updated successfully.`, 'success');
      } else {
        setBlogs([savedData, ...blogs]);
        addToast('Blog Created', `"${title}" added successfully.`, 'success');
      }

      closeFormModal();
    } catch (err) {
      addToast('Error Saving', err.message || 'Action failed.', 'error');
    }
  };

  const handleDeleteBlog = async () => {
    if (!deletingBlogId) return;

    try {
      const res = await fetch(`${API_BASE_URL}/${deletingBlogId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'Failed to delete blog.');
      }

      setBlogs(blogs.filter(b => b._id !== deletingBlogId));
      addToast('Blog Deleted', 'The blog was removed successfully.', 'success');
      closeDeleteModal();
    } catch (err) {
      addToast('Delete Failed', err.message || 'Failed to remove the blog.', 'error');
    }
  };

  // --- Handlers & Helpers ---
  const openAddModal = () => {
    setEditingBlog(null);
    // Auto-calculate next numeric ID
    const nextId = blogs.length > 0 ? Math.max(...blogs.map(b => b.id || 0)) + 1 : 1;
    setFormId(nextId);
    setFormTitle('');
    setFormImage('');
    setFormParagraph('');
    setIsFormModalOpen(true);
  };

  const openEditModal = (blog) => {
    setEditingBlog(blog);
    setFormId(blog.id || '');
    setFormTitle(blog.title || '');
    setFormImage(blog.image || '');
    setFormParagraph(blog.paragraph || '');
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setEditingBlog(null);
  };

  const openDeleteModal = (id, title) => {
    setDeletingBlogId(id);
    setDeletingBlogTitle(title);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setDeletingBlogId(null);
    setDeletingBlogTitle('');
  };

  // Stats Counters
  const totalCount = blogs.length;

  // Search filter implementation
  const filteredBlogs = blogs.filter(blog => 
    (blog.title && blog.title.toLowerCase().includes(searchQuery.toLowerCase())) || 
    (blog.paragraph && blog.paragraph.toLowerCase().includes(searchQuery.toLowerCase())) ||
    (blog.id && String(blog.id).includes(searchQuery))
  );

  return (
    <>
      {/* Statistics Cards */}
      <section className="stats-section">
        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <i className="fa-solid fa-feather-pointed"></i>
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Articles</span>
            <h3>{loading ? '...' : totalCount}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <i className="fa-solid fa-images"></i>
          </div>
          <div className="stat-info">
            <span className="stat-label">Image Assets</span>
            <h3>{loading ? '...' : blogs.filter(b => b.image).length}</h3>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper">
            <i className="fa-solid fa-database"></i>
          </div>
          <div className="stat-info">
            <span className="stat-label">Connected Collection</span>
            <h3>Blog</h3>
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
              placeholder="Search by ID, title, or paragraph..." 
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
            <i className="fa-solid fa-plus"></i> Add New Blog
          </button>
        </div>

        {/* Cards Container */}
        <div className="blog-cards-container">
          {loading ? (
            // Loading skeletons
            <div className="blog-cards-grid">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="blog-card skeleton-card">
                  <div className="skeleton-pulse skeleton-image"></div>
                  <div className="blog-card-content">
                    <div className="skeleton-pulse skeleton-text" style={{ width: '30%', marginBottom: '0.75rem' }}></div>
                    <div className="skeleton-pulse skeleton-text" style={{ width: '80%', height: '16px', marginBottom: '0.5rem' }}></div>
                    <div className="skeleton-pulse skeleton-text" style={{ width: '100%', height: '12px', marginBottom: '0.35rem' }}></div>
                    <div className="skeleton-pulse skeleton-text" style={{ width: '90%', height: '12px', marginBottom: '1rem' }}></div>
                    <div className="blog-card-footer" style={{ borderTop: 'none', padding: '0', display: 'flex', gap: '0.5rem' }}>
                      <div className="skeleton-pulse" style={{ width: '32px', height: '32px', borderRadius: '4px' }}></div>
                      <div className="skeleton-pulse" style={{ width: '32px', height: '32px', borderRadius: '4px' }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            // Error Connection state
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--danger)' }}>
              <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '2.5rem', marginBottom: '1rem', display: 'block' }}></i>
              <strong>Connection Failed</strong>
              <p style={{ marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{error}</p>
              <button className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }} onClick={fetchBlogs}>Retry Connection</button>
            </div>
          ) : filteredBlogs.length === 0 ? (
            // Empty State
            <div className="empty-state-container">
              <div className="empty-icon"><i className="fa-solid fa-newspaper"></i></div>
              <h3>No blogs found</h3>
              <p>
                {searchQuery 
                  ? `No blogs match your search criteria "${searchQuery}".`
                  : 'There are no blog posts in the Blog collection. Create your first post!'}
              </p>
              {!searchQuery && (
                <button className="btn btn-primary btn-sm" onClick={openAddModal}>Create First Blog</button>
              )}
            </div>
          ) : (
            // Renders Blogs as Cards
            <div className="blog-cards-grid">
              {filteredBlogs.map(blog => (
                <div key={blog._id} className="blog-card card">
                  <div className="blog-card-image-wrapper">
                    <img 
                      src={blog.image} 
                      alt={blog.title} 
                      onError={(e) => { e.target.src = 'https://placehold.co/600x400?text=No+Image'; }}
                      className="blog-card-image"
                    />
                    <span className="blog-card-badge">#{blog.id}</span>
                  </div>
                  <div className="blog-card-content">
                    <h3 className="blog-card-title" title={blog.title}>{blog.title}</h3>
                    <p className="blog-card-text">{blog.paragraph}</p>
                    <button 
                      className="btn btn-secondary btn-sm read-more-btn" 
                      onClick={() => addToast('Article View', `Opening: "${blog.title}"`, 'info')}
                    >
                      Read More <i className="fa-solid fa-arrow-right"></i>
                    </button>
                    <div className="blog-card-footer">
                      <span className="blog-card-date">Article</span>
                      <div className="row-actions">
                        <button className="btn-action edit" onClick={() => openEditModal(blog)} aria-label="Edit blog">
                          <i className="fa-solid fa-pencil"></i>
                        </button>
                        <button className="btn-action delete" onClick={() => openDeleteModal(blog._id, blog.title)} aria-label="Delete blog">
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Save Blog Form Modal overlay */}
      <div className={`modal-overlay ${isFormModalOpen ? 'open' : ''}`}>
        <div className="modal-content card">
          <div className="modal-header">
            <h2>{editingBlog ? 'Edit Blog Article' : 'Create New Blog'}</h2>
            <button className="btn-close-modal" onClick={closeFormModal}>&times;</button>
          </div>
          
          <form className="post-form-layout" onSubmit={handleSaveBlog}>
            <div className="form-group">
              <label htmlFor="blog-id">Numeric ID</label>
              <input 
                type="number" 
                id="blog-id"
                required 
                min="1"
                placeholder="Enter numerical ID (e.g. 1)..."
                value={formId}
                onChange={(e) => setFormId(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="blog-title">Blog Title</label>
              <input 
                type="text" 
                id="blog-title"
                required 
                placeholder="Enter article title..."
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="blog-image">Image URL</label>
              <input 
                type="url" 
                id="blog-image"
                required 
                placeholder="https://picsum.photos/seed/.../600/400"
                value={formImage}
                onChange={(e) => setFormImage(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="blog-paragraph">Paragraph Body</label>
              <textarea 
                id="blog-paragraph"
                required 
                rows="5"
                placeholder="Write the blog text content..."
                value={formParagraph}
                onChange={(e) => setFormParagraph(e.target.value)}
                style={{
                  padding: '0.6rem',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-primary)',
                  borderRadius: 'var(--border-radius-sm)',
                  fontSize: '0.9rem',
                  resize: 'vertical'
                }}
              />
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeFormModal}>Cancel</button>
              <button type="submit" className="btn btn-primary">Save Article</button>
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
          <h2>Delete Blog Article</h2>
          <p>Are you sure you want to delete this blog post? This action is permanent and cannot be undone.</p>
          <div className="delete-info-details">"{deletingBlogTitle}"</div>
          
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={closeDeleteModal}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={handleDeleteBlog}>Yes, Delete Article</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default BlogCrud;
