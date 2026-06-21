import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Webcam from 'react-webcam';
import toast from 'react-hot-toast';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import WarningIcon from '@mui/icons-material/Warning';
import detectionService from '../services/detectionService';
import './detection.css';

const videoConstraints = {
  width: { ideal: 640 },
  height: { ideal: 480 },
  facingMode: 'user'
};

function useBeepAlarm() {
  const audioRef = useRef(null);
  const beepRef = useRef(null);

  const play = useCallback(() => {
    try {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
        return;
      }
    } catch (_) {}
    try {
      if (!beepRef.current) {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = 800;
        osc.type = 'sine';
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        beepRef.current = { ctx, osc, gain };
      }
      const { ctx, osc } = beepRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.3);
    } catch (_) {}
  }, []);

  return { audioRef, play };
}

const Detection = () => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isSoundActive, setIsSoundActive] = useState(true);
  const [isDrowsy, setIsDrowsy] = useState(false);
  const [confidence, setConfidence] = useState(0);
  const [serverStatus, setServerStatus] = useState('checking');
  const [eyesDetected, setEyesDetected] = useState(0);
  const webcamRef = useRef(null);
  const detectionInterval = useRef(null);
  const { audioRef, play: playAlarm } = useBeepAlarm();

  const checkServer = useCallback(async () => {
    const result = await detectionService.checkServer();
    if (result.status === 'healthy') {
      setServerStatus('connected');
      return result;
    }
    if (result.status === 'degraded') {
      setServerStatus('degraded');
      toast.error('Serveur actif mais modèle non chargé.');
      return result;
    }
    setServerStatus('disconnected');
    return result;
  }, []);

  useEffect(() => {
    let mounted = true;
    checkServer().then((result) => {
      if (mounted && result.status === 'healthy') toast.success('Serveur connecté');
    });
    const id = setInterval(() => {
      if (serverStatus !== 'connected') checkServer();
    }, 8000);
    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, [checkServer, serverStatus]);

  const performDetection = useCallback(async () => {
    if (!webcamRef.current || serverStatus !== 'connected') return;
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    const result = await detectionService.detectDrowsiness(imageSrc);
    if (result.status === 'success') {
      setIsDrowsy(result.is_drowsy);
      setConfidence((result.confidence ?? 0) * 100);
      setEyesDetected(result.eyes_detected ?? 0);
      if (result.is_drowsy && isSoundActive) {
        playAlarm();
        toast.error('Somnolence détectée !', { duration: 3000 });
      }
    }
  }, [serverStatus, isSoundActive, playAlarm]);

  useEffect(() => {
    if (isCameraActive && serverStatus === 'connected') {
      detectionInterval.current = setInterval(performDetection, 800);
    } else {
      if (detectionInterval.current) clearInterval(detectionInterval.current);
    }
    return () => {
      if (detectionInterval.current) clearInterval(detectionInterval.current);
    };
  }, [isCameraActive, serverStatus, performDetection]);

  const toggleCamera = () => {
    setIsCameraActive(prev => !prev);
    if (!isCameraActive) {
      if (serverStatus === 'connected') toast.success('Caméra activée');
      else toast.error('Activez le serveur avant de lancer la détection.');
    } else {
      setIsDrowsy(false);
      setConfidence(0);
      setEyesDetected(0);
      toast('Caméra désactivée');
    }
  };

  const canStartDetection = serverStatus === 'connected';

  return (
    <div className="detection">
      <audio ref={audioRef} src="/alarm.wav" preload="auto" />
      <div className="detection-container">
        <motion.div
          className="camera-section"
          initial={{ scale: 0.98, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="camera-container">
            {isCameraActive ? (
              <>
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={videoConstraints}
                  className="webcam"
                  mirrored
                />
                {isDrowsy && (
                  <motion.div
                    className="drowsy-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <WarningIcon className="overlay-icon" />
                    <span>SOMNOLENCE DÉTECTÉE</span>
                  </motion.div>
                )}
              </>
            ) : (
              <div className="camera-placeholder">
                <VideocamOffIcon className="placeholder-icon" />
                <p>Caméra désactivée</p>
                <span className="placeholder-hint">Cliquez sur « Activer la caméra » pour démarrer</span>
              </div>
            )}
          </div>

          <div className="camera-controls">
            <button
              type="button"
              className={`control-btn camera-btn ${isCameraActive ? 'active' : ''}`}
              onClick={toggleCamera}
              disabled={!canStartDetection}
            >
              {isCameraActive ? <VideocamIcon /> : <VideocamOffIcon />}
              {isCameraActive ? 'Désactiver' : 'Activer'} la caméra
            </button>
            <button
              type="button"
              className={`control-btn sound-btn ${isSoundActive ? 'active' : ''}`}
              onClick={() => setIsSoundActive(prev => !prev)}
            >
              {isSoundActive ? <VolumeUpIcon /> : <VolumeOffIcon />}
              Alerte {isSoundActive ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className={`server-status status-${serverStatus}`}>
            {serverStatus === 'connected' && 'Serveur connecté'}
            {serverStatus === 'degraded' && 'Serveur actif — modèle absent'}
            {serverStatus === 'disconnected' && 'Serveur déconnecté'}
            {serverStatus === 'checking' && 'Vérification…'}
          </div>
        </motion.div>

        <motion.div
          className="info-section"
          initial={{ x: 24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.3 }}
        >
          <h2>État de la détection</h2>
          <div className={`status-card ${isDrowsy ? 'drowsy' : 'awake'}`}>
            <div className="status-icon">{isDrowsy ? '😴' : '👁️'}</div>
            <div className="status-text">
              <h3>{isDrowsy ? 'Somnolence' : 'Éveillé'}</h3>
              <p className="confidence">Confiance : {confidence.toFixed(0)} %</p>
              {isCameraActive && <p className="eyes">Yeux détectés : {eyesDetected}</p>}
            </div>
          </div>
          <div className="info-text">
            <p>Le modèle analyse vos yeux en temps réel.</p>
            <p>Une alerte sonore se déclenche en cas de somnolence.</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Detection;
