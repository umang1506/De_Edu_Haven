import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BACKEND_URL } from '../api/api';
import { LogOut, User as UserIcon, PlusSquare, Menu, X, ChevronDown, BookOpen, Search, Layout } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar glass">
      <div className="container nav-content">
        <Link to="/" className="logo">
          <BookOpen className="logo-icon" size={28} />
          <span>EduHaven</span>
        </Link>

        <form className="search-bar" onSubmit={(e) => {
          e.preventDefault();
          if (search.trim()) {
            navigate(`/?search=${encodeURIComponent(search.trim())}`);
            setSearch('');
          }
        }}>
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search knowledge..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>

        {/* Desktop Menu */}
        <div className="nav-links">
          {user ? (
            <div className="user-section">
              <Link to="/create" className="nav-btn create-btn">
                <PlusSquare size={18} />
                <span>Create Post</span>
              </Link>
              
              <div 
                className="profile-menu"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <div className="avatar-wrapper">
                  <img 
                    src={user.profile?.avatar ? `${BACKEND_URL}${user.profile.avatar}` : '/default-avatar.png'} 
                    alt={user.user.username} 
                  />
                </div>
                <span className="username">{user.user.username}</span>
                <ChevronDown size={16} />

                {showDropdown && (
                  <div className="dropdown-menu glass animate-fade">
                    <Link to="/me" className="dropdown-item">
                      <UserIcon size={16} />
                      Profile
                    </Link>
                    <button onClick={handleLogout} className="dropdown-item logout">
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="auth-btns">
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="nav-btn register-btn">Sign Up</Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="mobile-toggle" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="mobile-menu glass animate-fade">
          {user ? (
            <>
              <Link to="/me" onClick={() => setIsOpen(false)}>Profile</Link>
              <Link to="/create" onClick={() => setIsOpen(false)}>Create Post</Link>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsOpen(false)}>Login</Link>
              <Link to="/register" onClick={() => setIsOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
