import { createContext, useContext } from 'react';

interface AuthContextType {
  session: any;
  user: any;
  role: string;
  logout: () => Promise<void>;
  isLoading: boolean;
  timeUntilInactive: number;
  authEnabled: boolean;
}

const AuthContext = createContext<AuthContextType>({ 
  session: null, 
  user: null, 
  role: 'guest', 
  logout: async () => {},
  isLoading: false,
  timeUntilInactive: 0,
  authEnabled: false
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  console.log('[AuthContext] Authentication context providing logged-out state by default');
  
  // Provide logged-out state by default - authentication is handled by Google OAuth
  const authValues = {
    session: null,
    user: null,
    role: 'guest',
    logout: async () => {
      console.log('[AuthContext] Logout called - no action needed (Google OAuth handles this)');
    },
    isLoading: false,
    timeUntilInactive: 0,
    authEnabled: false
  };

  return (
    <AuthContext.Provider value={authValues}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
