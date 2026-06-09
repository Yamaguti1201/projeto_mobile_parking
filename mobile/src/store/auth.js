import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const TOKEN_KEY = '@parking:token';
const USER_KEY = '@parking:user';

export const login = async (username, password) => {
  const response = await api.post('/token/', { username, password });
  const { access, refresh } = response.data;

  await AsyncStorage.setItem(TOKEN_KEY, access);
  await AsyncStorage.setItem('@parking:refresh', refresh);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify({ username }));

  return { access, username };
};

export const logout = async () => {
  await AsyncStorage.multiRemove([TOKEN_KEY, '@parking:refresh', USER_KEY]);
};

export const getToken = async () => {
  return await AsyncStorage.getItem(TOKEN_KEY);
};

export const getUser = async () => {
  const user = await AsyncStorage.getItem(USER_KEY);
  return user ? JSON.parse(user) : null;
};

export const isAuthenticated = async () => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  return !!token;
};