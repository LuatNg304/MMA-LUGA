import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  id: number;
  email: string;
  username: string;
  name: {
    firstname: string;
    lastname: string;
  };
  phone: string;
  address: {
    city: string;
    street: string;
    number: number;
    zipcode: string;
  };
}

interface AuthContextType {
  token: string | null;
  user: UserProfile | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStoredSession();
  }, []);

  const loadStoredSession = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('@auth_token');
      const storedUsername = await AsyncStorage.getItem('@auth_username');
      
      if (storedToken && storedUsername) {
        setToken(storedToken);
        // Fetch matching user details to restore profile
        await fetchUserDetails(storedUsername);
      }
    } catch (e) {
      console.error('Failed to load auth session:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUserDetails = async (username: string): Promise<UserProfile | null> => {
    try {
      const response = await fetch('https://fakestoreapi.com/users');
      if (!response.ok) throw new Error('Cannot fetch user data');
      
      const users: UserProfile[] = await response.json();
      const foundUser = users.find((u) => u.username.toLowerCase() === username.toLowerCase());
      
      if (foundUser) {
        setUser(foundUser);
        return foundUser;
      }
      return null;
    } catch (e) {
      console.error('Fetch user details error:', e);
      return null;
    }
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('https://fakestoreapi.com/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      if (!response.ok) {
        throw new Error('Tên đăng nhập hoặc mật khẩu không chính xác.');
      }

      const data = await response.json();
      const userToken = data.token;

      if (userToken) {
        // Save credentials
        await AsyncStorage.setItem('@auth_token', userToken);
        await AsyncStorage.setItem('@auth_username', username);
        setToken(userToken);
        
        // Load details
        const profile = await fetchUserDetails(username);
        if (!profile) {
          // Fallback user details if API failed to find or respond
          const fallbackUser: UserProfile = {
            id: 999,
            email: `${username}@gmail.com`,
            username,
            name: { firstname: username, lastname: 'User' },
            phone: '0123-456-789',
            address: { city: 'Hà Nội', street: 'Phố Huế', number: 1, zipcode: '100000' }
          };
          setUser(fallbackUser);
        }
        return true;
      }
      return false;
    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await AsyncStorage.removeItem('@auth_token');
      await AsyncStorage.removeItem('@auth_username');
      setToken(null);
      setUser(null);
    } catch (e) {
      console.error('Failed to logout:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isLoading,
        login,
        logout,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
