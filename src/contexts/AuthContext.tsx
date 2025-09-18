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
  session: { authenticated: true }, 
  user: { email: 'admin@local.dev', name: 'Local Admin' }, 
  role: 'admin', 
  logout: async () => {},
  isLoading: false,
  timeUntilInactive: 0,
  authEnabled: false
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  console.log('[AuthContext] Authentication disabled - providing admin access');
  
  // Provide static values bypassing all authentication
  const authValues = {
    session: { authenticated: true },
    user: { email: 'admin@local.dev', name: 'Local Admin' },
    role: 'admin',
    logout: async () => {
      console.log('[AuthContext] Logout called - no action needed');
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
