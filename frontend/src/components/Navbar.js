
import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import './Navbar.css';

function Navbar() {
  const navigate = useNavigate(); // hook to navigate programmatically
  const isAuthed = Boolean(localStorage.getItem('finsevak_token'));

  const handleLogout = () => {
    localStorage.removeItem('finsevak_token');
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/home" className="logo" aria-label="FinSevak home">
          <img src="/finsevak-logo.png" alt="FinSevak — Your Personal Finance Companion" />
        </Link>
        <NavLink to="/ask" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Ask AI</NavLink>
        <NavLink to="/learning" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Learning</NavLink>
        <NavLink to="/calculators" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} end>Calculators</NavLink>
        <NavLink to="/schemes" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>Government Schemes</NavLink>
      </div>
      <div className="nav-right">
        <button className="cta-btn" onClick={() => navigate('/ask')}>Get Advice</button>
        {!isAuthed && (
          <button className="cta-btn" style={{ marginLeft: 8 }} onClick={() => navigate('/')}>Login</button>
        )}
        {isAuthed && (
          <button className="cta-btn" style={{ marginLeft: 8 }} onClick={handleLogout}>Logout</button>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
