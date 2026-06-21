import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import VideocamIcon from '@mui/icons-material/Videocam';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import './home.css';  // Changé de Home.css à home.css

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home">
      <motion.div 
        className="hero"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.h1
          initial={{ y: -50 }}
          animate={{ y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Détection de Somnolence
          <span className="gradient-text"> par IA</span>
        </motion.h1>
        
        <motion.p
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Un système avancé de détection de la somnolence utilisant le machine learning
          pour votre sécurité au volant ou au travail.
        </motion.p>

        <motion.button
          className="cta-button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/detection')}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <VideocamIcon />
          Commencer la détection
        </motion.button>

        <div className="features">
          <motion.div 
            className="feature-card"
            initial={{ x: -100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <SecurityIcon className="feature-icon" />
            <h3>Précis et Fiable</h3>
            <p>Modèle entraîné sur des milliers d'images pour une détection précise</p>
          </motion.div>

          <motion.div 
            className="feature-card"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 1 }}
          >
            <SpeedIcon className="feature-icon" />
            <h3>Temps Réel</h3>
            <p>Détection instantanée avec alerte sonore en cas de somnolence</p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Home;