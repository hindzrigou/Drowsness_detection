import React from 'react';
import { motion } from 'framer-motion';
import './history.css';  // Changé de History.css à history.css

const History = () => {
  // Données simulées - à remplacer par vos vraies données
  const sessions = [
    { id: 1, date: '2024-01-15', duration: '2h 30m', alerts: 3, status: 'Terminé' },
    { id: 2, date: '2024-01-14', duration: '1h 45m', alerts: 1, status: 'Terminé' },
    { id: 3, date: '2024-01-13', duration: '3h 15m', alerts: 5, status: 'Terminé' },
  ];

  return (
    <div className="history">
      <motion.div 
        className="history-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1>Historique des détections</h1>
        
        <div className="stats-summary">
          <div className="stat-box">
            <span className="stat-value">3</span>
            <span className="stat-label">Sessions</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">9</span>
            <span className="stat-label">Alertes</span>
          </div>
          <div className="stat-box">
            <span className="stat-value">7.5h</span>
            <span className="stat-label">Temps total</span>
          </div>
        </div>

        <div className="sessions-list">
          <h2>Sessions récentes</h2>
          {sessions.map(session => (
            <motion.div 
              key={session.id}
              className="session-card"
              whileHover={{ scale: 1.02 }}
            >
              <div className="session-date">{session.date}</div>
              <div className="session-details">
                <span>Durée: {session.duration}</span>
                <span>Alertes: {session.alerts}</span>
                <span className="session-status">{session.status}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default History;