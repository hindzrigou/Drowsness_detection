import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import HomeIcon from '@mui/icons-material/Home';
import VideocamIcon from '@mui/icons-material/Videocam';
import HistoryIcon from '@mui/icons-material/History';
import './navbar.css';  // Changé de Navbar.css à navbar.css

const Navbar = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: HomeIcon, label: 'Accueil' },
    { path: '/detection', icon: VideocamIcon, label: 'Détection' },
    { path: '/history', icon: HistoryIcon, label: 'Historique' }
  ];

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="logo-icon"
          >
            😴
          </motion.span>
          <span className="logo-text">Drowsiness Detection</span>
        </Link>

        <div className="nav-links">
          {navItems.map((item, index) => (
            <motion.div
              key={item.path}
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                to={item.path}
                className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                <item.icon className="nav-icon" />
                <span>{item.label}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;