import { useGoogleLogin } from '@react-oauth/google';
import { useState } from 'react';

// Admin email whitelist - only these emails can access admin features
const ADMIN_EMAILS = [
  'samkit511511@gmail.com',
  // Add more admin emails here as needed
];

interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  isAdmin: boolean;
}

interface GoogleLoginProps {
  onSuccess: (user: GoogleUser) => void;
  onError: (error: string) => void;
}

export default function GoogleLogin({ onSuccess, onError }: GoogleLoginProps) {
  const [loading, setLoading] = useState(false);
  
  // Check if Google OAuth is properly configured
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const isGoogleConfigured = googleClientId && googleClientId !== 'YOUR_GOOGLE_CLIENT_ID_HERE' && !googleClientId.includes('your-google-client-id-here');
  
  // If Google OAuth is not configured, show a setup message
  if (!isGoogleConfigured) {
    return (
      <div className="w-full space-y-4">
        <div className="bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-700 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">⚠️</span>
            <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200">Google OAuth Not Configured</h3>
          </div>
          <p className="text-yellow-700 dark:text-yellow-300 mb-4">
            To enable Google authentication, you need to set up your Google Client ID.
          </p>
          <div className="text-sm text-yellow-600 dark:text-yellow-400 space-y-2">
            <p><strong>Setup Instructions:</strong></p>
            <ol className="list-decimal list-inside space-y-1 ml-4">
              <li>Go to <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="underline hover:text-yellow-800 dark:hover:text-yellow-200">Google Cloud Console</a></li>
              <li>Create a new project or select an existing one</li>
              <li>Enable the Google+ API</li>
              <li>Create OAuth 2.0 credentials</li>
              <li>Add <code className="bg-yellow-100 dark:bg-yellow-800 px-1 rounded">http://localhost:5173</code> to authorized origins</li>
              <li>Update the <code className="bg-yellow-100 dark:bg-yellow-800 px-1 rounded">.env</code> file with your Client ID</li>
            </ol>
          </div>
        </div>
        
        {/* Temporary bypass for development */}
        <button
          onClick={() => {
            // For development, simulate a successful login with a test admin user
            const testUser = {
              email: 'admin@gdgoenka.ac.in',
              name: 'Test Admin',
              picture: '',
              isAdmin: true
            };
            onSuccess(testUser);
          }}
          className="w-full px-8 py-5 bg-blue-500 hover:bg-blue-600 text-white rounded-2xl font-semibold text-xl transition-all duration-300 transform hover:scale-[1.02] shadow-lg hover:shadow-xl"
        >
          🚀 Continue as Test Admin (Development Only)
        </button>
      </div>
    );
  }

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        // Fetch user info from Google API
        const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: {
            Authorization: `Bearer ${tokenResponse.access_token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch user info from Google');
        }

        const userInfo = await response.json();
        
        // Check if user email is in admin whitelist
        const isAdmin = ADMIN_EMAILS.includes(userInfo.email.toLowerCase());
        
        if (!isAdmin) {
          onError(`Access denied. "${userInfo.email}" is not authorized for admin access.`);
          setLoading(false);
          return;
        }

        const user: GoogleUser = {
          email: userInfo.email,
          name: userInfo.name,
          picture: userInfo.picture,
          isAdmin: true,
        };

        // Store user data in localStorage for persistence
        localStorage.setItem('googleUser', JSON.stringify(user));
        localStorage.setItem('googleToken', tokenResponse.access_token);
        
        onSuccess(user);
        setLoading(false);
      } catch (error) {
        console.error('Google login error:', error);
        onError('Failed to authenticate with Google. Please try again.');
        setLoading(false);
      }
    },
    onError: (error) => {
      console.error('Google OAuth error:', error);
      onError('Google authentication failed. Please try again.');
      setLoading(false);
    },
  });

  return (
    <button
      onClick={() => login()}
      disabled={loading}
      className="group w-full flex items-center justify-center gap-4 px-8 py-5 border-2 border-gray-200 dark:border-gray-600 rounded-2xl bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-blue-300 dark:hover:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-400 shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-xl font-semibold"
    >
      {loading ? (
        <div className="w-7 h-7 border-3 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      ) : (
        <svg className="w-7 h-7 group-hover:scale-110 transition-transform duration-300" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
      )}
      {loading ? 'Signing in with Google...' : 'Sign in with Google'}
    </button>
  );
}

// Helper functions for managing stored user data
export const getStoredUser = (): GoogleUser | null => {
  try {
    const userData = localStorage.getItem('googleUser');
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error getting stored user:', error);
    return null;
  }
};

export const getStoredToken = (): string | null => {
  return localStorage.getItem('googleToken');
};

export const clearStoredUser = (): void => {
  localStorage.removeItem('googleUser');
  localStorage.removeItem('googleToken');
};
