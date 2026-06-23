import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import DeckStudy from './pages/DeckStudy';
import Community from './pages/Community';
import PostDetail from './pages/PostDetail';
import PostCreate from './pages/PostCreate';

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <Link to="/" className="text-gradient" style={{ fontSize: '1.5rem', fontWeight: 'bold', textDecoration: 'none' }}>
        FlashCard Master
      </Link>
      <div className="nav-links">
        <Link to="/" className="nav-link">Home</Link>
        <Link to="/community" className="nav-link">Community</Link>
        {user ? (
          <>
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <button onClick={onLogout} className="btn btn-secondary" style={{ padding: '0.25rem 1rem' }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-link">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/';
  };

  return (
    <Router>
      <Navbar user={user} onLogout={handleLogout} />
      <div className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard user={user} />} />
          <Route path="/study/:deckId" element={<DeckStudy />} />
          <Route path="/community" element={<Community user={user} />} />
          <Route path="/community/posts/:id" element={<PostDetail user={user} />} />
          <Route path="/community/create" element={<PostCreate user={user} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
