import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.15.6:8000/api';; // Android Emulator
// const API_URL = 'http://localhost:8000/api'; // iOS Simulator
// const API_URL = 'http://SEU_IP:8000/api';   // Dispositivo físico

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@parking:token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(['@parking:token', '@parking:user']);
    }
    return Promise.reject(error);
  }
);

export default api;