import React from 'react';

function Home({ setCurrentView }) {
  return (
    <div className="home-container">
      <div className="welcome-banner">
        <h2>Backend Learning Workspace</h2>
        <p>Manage data collections, review publication logs, and administer API endpoints inside this dashboard control center.</p>
      </div>

      <div className="home-cards">
        <div className="home-card card">
          <div className="home-card-header">
            <span className="home-card-icon"><i className="fa-solid fa-table"></i></span>
            <h3>Table01 Registry</h3>
          </div>
          <p className="home-card-desc">
            Administer records in the standard student table database. Update details, track course enrollments, and check city demographics.
          </p>
          <div className="home-card-meta">
            <span>Collection: <strong>table01</strong></span>
            <span>API Route: <code>/api/table</code></span>
          </div>
          <button className="btn btn-primary" onClick={() => setCurrentView('table')}>
            Manage Table Records <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div className="home-card card">
          <div className="home-card-header">
            <span className="home-card-icon"><i className="fa-solid fa-feather-pointed"></i></span>
            <h3>Blog Articles</h3>
          </div>
          <p className="home-card-desc">
            Manage public publications, media links, titles, and paragraphs. Curate stories and post fresh technical content.
          </p>
          <div className="home-card-meta">
            <span>Collection: <strong>Blog</strong></span>
            <span>API Route: <code>/api/blogs</code></span>
          </div>
          <button className="btn btn-primary" onClick={() => setCurrentView('blog')}>
            Manage Blog Content <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>

      <div className="system-status-section card">
        <h4><i className="fa-solid fa-circle-check" style={{ color: 'var(--text-primary)' }}></i> Workspace Status</h4>
        <div className="status-grid">
          <div className="status-item">
            <span className="status-label">Database</span>
            <span className="status-value">Connected (MongoDB Atlas)</span>
          </div>
          <div className="status-item">
            <span className="status-label">Backend Server</span>
            <span className="status-value">Running (Port 5000)</span>
          </div>
          <div className="status-item">
            <span className="status-label">Environment</span>
            <span className="status-value">Development Mode</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
