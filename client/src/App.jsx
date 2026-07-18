import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './components/Home';
import TableCrud from './components/TableCrud';
import BlogCrud from './components/BlogCrud';

function App() {
  // --- States ---
  const [currentView, setCurrentView] = useState('home'); // 'home', 'table', 'blog'
  const [toasts, setToasts] = useState([]);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  // --- Effects ---
  useEffect(() => {
    // Initial theme set
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Toast System
  const addToast = (title, message, type = 'success') => {
    const id = Date.now();
    const newToast = { id, title, message, type };
    setToasts((prev) => [...prev, newToast]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <>
      {/* Toast notifications container */}
      <div className="toast-container">
        {toasts.map((t) => (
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
            <button className="toast-close" onClick={() => removeToast(t.id)}>
              &times;
            </button>
          </div>
        ))}
      </div>

      {/* Main dashboard frame */}
      <div className="dashboard-container">
        <header className="dashboard-header">
          <div className="header-left">
            <div className="logo-area">
              <span className="logo-icon">
                <i className="fa-solid fa-feather-pointed"></i>
              </span>
              <h1>PostFlow</h1>
            </div>
            <p className="subtitle">Database Administration CRUD Portal</p>
          </div>
          <div className="header-right">
            <Navbar currentView={currentView} setCurrentView={setCurrentView} />
          </div>
        </header>

        {/* Dynamic page content */}
        {currentView === 'home' && <Home setCurrentView={setCurrentView} />}
        {currentView === 'table' && <TableCrud addToast={addToast} />}
        {currentView === 'blog' && <BlogCrud addToast={addToast} />}

        <footer
          className="dashboard-footer-info"
          style={{
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            marginTop: '1.5rem',
          }}
        >
          <p>&copy; 2026 PostFlow Admin. Connected to MongoDB & Express.</p>
        </footer>
      </div>
    </>
  );
}

export default App;
