import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

class DetectionService {
  constructor() {
    this.apiUrl = API_URL.replace(/\/$/, '');
  }

  async checkServer() {
    try {
      const response = await axios.get(`${this.apiUrl}/health`, { timeout: 5000 });
      const data = response.data;
      return {
        status: data.model_loaded ? 'healthy' : 'degraded',
        model_loaded: !!data.model_loaded
      };
    } catch (error) {
      console.error('Serveur non disponible:', error?.message || error);
      return { status: 'error', message: 'Serveur non disponible', model_loaded: false };
    }
  }

  async detectDrowsiness(imageBase64) {
    if (!imageBase64) {
      return { status: 'error', message: 'Image manquante' };
    }
    try {
      const response = await axios.post(
        `${this.apiUrl}/detect`,
        { image: imageBase64 },
        { timeout: 10000 }
      );
      return response.data;
    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Erreur de détection';
      console.error('Erreur de détection:', msg);
      return { status: 'error', message: msg };
    }
  }
}

export default new DetectionService();