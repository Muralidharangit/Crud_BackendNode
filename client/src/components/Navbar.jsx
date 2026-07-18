import React from 'react';

function Navbar({ currentView, setCurrentView }) {
  return (
    <nav className="nav-links">
      <button 
        className={`nav-link ${currentView === 'home' ? 'active' : ''}`} 
        onClick={() => setCurrentView('home')}
      >
        Home
      </button>
      <button 
        className={`nav-link ${currentView === 'table' ? 'active' : ''}`} 
        onClick={() => setCurrentView('table')}
      >
        Table CRUD
      </button>
      <button 
        className={`nav-link ${currentView === 'blog' ? 'active' : ''}`} 
        onClick={() => setCurrentView('blog')}
      >
        Blog CRUD
      </button>
    </nav>
  );
}

export default Navbar;
