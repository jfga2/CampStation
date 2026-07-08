import { createContext, useState } from 'react';
import { login as apiLogin } from '../services/api';

const AuthContext = createContext(null);

const readStoredUser = () => {
  const storedUser = localStorage.getItem('user');
  const token = localStorage.getItem('token');
  if (!storedUser || !token) return null;
  try {
    return JSON.parse(storedUser);
  } catch {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => (user ? localStorage.getItem('token') : null));

  const login = async (email, password) => {
    const response = await apiLogin(email, password);
    const { token: jwt, id, email: userEmail, role } = response.data;

    const userData = { id, email: userEmail, role };
    setToken(jwt);
    setUser(userData);
    localStorage.setItem('token', jwt);
    localStorage.setItem('user', JSON.stringify(userData));

    return userData;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const isAuthenticated = !!token && !!user;
  const isCamper = user?.role === 'ROLE_CAMPER';
  const isManager = user?.role === 'ROLE_CAMPING';
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const loading = false;

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated, isCamper, isManager, isAdmin, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
