import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from '../utils/auth';

export default function Navbar() {
  const user = getCurrentUser();
  const nav = useNavigate();
  const handleLogout = () => {
    logout();
    nav('/login');
  };
  return (
    <nav style={{ display:'flex', gap:12, padding:12, borderBottom:'1px solid #ddd' }}>
      <Link to="/">Home</Link>
      {user && <Link to="/create">Create Event</Link>}
      {user && <Link to="/my-events">My Events</Link>}
      <div style={{ marginLeft: 'auto' }}>
        {!user && <Link to="/login">Login</Link>}
        {!user && <Link to="/register" style={{ marginLeft: 12 }}>Register</Link>}
        {user && <span style={{ marginRight: 8 }}>Hi, {user.name || user.email}</span>}
        {user && <button onClick={handleLogout}>Logout</button>}
      </div>
    </nav>
  );
}
