import React, { createContext, useContext, useState, useEffect } from 'react';
import { DEMO_USERS } from '../services/mockData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ecoshare_current_user');
      return saved ? JSON.parse(saved) : DEMO_USERS.donor; // default to donor for immediate testing
    } catch {
      return DEMO_USERS.donor;
    }
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('ecoshare_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ecoshare_current_user');
    }
  }, [user]);

  const switchDemoRole = (role) => {
    if (role === 'guest') {
      setUser(null);
    } else if (DEMO_USERS[role]) {
      setUser(DEMO_USERS[role]);
    }
  };

  const login = async ({ email, password, role = 'donor' }) => {
    setLoading(true);
    await new Promise((res) => setTimeout(res, 300)); // smooth transition
    const matchedUser = DEMO_USERS[role] || {
      id: `user-${Date.now()}`,
      name: email.split('@')[0],
      email,
      role,
      organization: `${email.split('@')[0]}'s Organization`,
    };
    setUser(matchedUser);
    setLoading(false);
    return matchedUser;
  };

  const register = async (formData) => {
    setLoading(true);
    await new Promise((res) => setTimeout(res, 400));
    const newUser = {
      id: `user-${Date.now()}`,
      name: formData.name || 'New User',
      email: formData.email,
      role: formData.role || 'donor',
      organization: formData.organization || formData.name || 'Organization',
      phone: formData.phone || '',
      address: formData.address || 'San Francisco, CA',
    };
    setUser(newUser);
    setLoading(false);
    return newUser;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user ? user.role : 'guest',
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        switchDemoRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
