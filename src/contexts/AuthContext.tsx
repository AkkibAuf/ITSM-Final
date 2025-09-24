import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'itadmin' | 'networkadmin' | 'hr' | 'itemp' | 'networkemp';
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on app load
    const savedUser = localStorage.getItem('itsm_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock authentication - in real app, this would be an API call
      const users = [
        {
          email: 'admin@company.com',
          password: 'admin123',
          userData: {
            id: '1',
            email: 'admin@company.com',
            name: 'Admin User',
            role: 'admin' as const
          }
        },
        {
          email: 'user@company.com',
          password: 'user123',
          userData: {
            id: '2',
            email: 'user@company.com',
            name: 'Regular User',
            role: 'user' as const
          }
        },
        {
          email: 'itadmin@company.com',
          password: 'itadmin123',
          userData: {
            id: '3',
            email: 'aadilmohd6097@gmail.com',
            name: 'IT Admin',
            role: 'itadmin' as const
          }
        },
        {
          email: 'networkadmin@company.com',
          password: 'networkadmin123',
          userData: {
            id: '4',
            email: 'networkadmin@company.com',
            name: 'Network Admin',
            role: 'networkadmin' as const
          }
        },
        {
          email: 'hr@company.com',
          password: 'hr123',
          userData: {
            id: '5',
            email: 'hr@company.com',
            name: 'HR Manager',
            role: 'hr' as const
          }
        },
        {
          email: 'itemp@company.com',
          password: 'itemp123',
          userData: {
            id: '6',
            email: 'itemp@company.com',
            name: 'IT Employee',
            role: 'itemp' as const
          }
        },
        {
          email: 'networkemp@company.com',
          password: 'networkemp123',
          userData: {
            id: '7',
            email: 'networkemp@company.com',
            name: 'Network Employee',
            role: 'networkemp' as const
          }
        }
      ];

      const foundUser = users.find(u => u.email === email && u.password === password);
      
      if (foundUser) {
        setUser(foundUser.userData);
        localStorage.setItem('itsm_user', JSON.stringify(foundUser.userData));
        return true;
      } else {
        return false;
      }
    } catch (error) {
      return false;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (name: string, email: string, password: string): Promise<boolean> => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock signup - in real app, this would be an API call
      const userData: User = {
        id: Date.now().toString(),
        email,
        name,
        role: 'user'
      };
      setUser(userData);
      localStorage.setItem('itsm_user', JSON.stringify(userData));
      return true;
    } catch (error) {
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('itsm_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
