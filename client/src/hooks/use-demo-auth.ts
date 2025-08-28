import { useState, useEffect } from 'react';

interface DemoUser {
  sub: string;
  name: string;
  email: string;
  given_name: string;
  family_name: string;
  picture: string;
  provider: string;
}

export function useDemoAuth() {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const demoUserData = localStorage.getItem('demoUser');
    if (demoUserData) {
      const parsedUser = JSON.parse(demoUserData);
      setUser(parsedUser);
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('demoUser');
    setUser(null);
    setIsAuthenticated(false);
    window.location.href = '/';
  };

  return {
    user,
    isAuthenticated,
    isLoading,
    logout
  };
}