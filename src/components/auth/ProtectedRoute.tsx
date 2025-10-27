import React, { useState, useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import GoogleLogin, { getStoredUser, clearStoredUser } from './GoogleLogin';
import { AnimatedBackground } from '../ui/animated-background';

interface GoogleUser {
  email: string;
  name: string;
  picture: string;
  isAdmin: boolean;
}

interface ProtectedRouteProps {
  children?: React.ReactNode;
  requireGoogleAuth?: boolean;
}

export default function ProtectedRoute({ children, requireGoogleAuth = false }: ProtectedRouteProps) {
  const { session, isLoading: authLoading } = useAuth();
  const [localGoogleUser, setLocalGoogleUser] = useState<GoogleUser | null>(null);
  const [loading, setLoading] = useState(requireGoogleAuth);
  const [error, setError] = useState<string>('');

  // Check for existing Google authentication on component mount
  useEffect(() => {
    if (requireGoogleAuth) {
      const checkGoogleAuth = () => {
        // Check localStorage for stored Google user
        const user = getStoredUser();
        if (user && user.isAdmin) {
          setLocalGoogleUser(user);
        }
        setLoading(false);
      };
      checkGoogleAuth();
    }
  }, [requireGoogleAuth]);

  const handleLoginSuccess = (user: GoogleUser) => {
    setLocalGoogleUser(user);
    setError('');
  };

  const handleLoginError = (error: string) => {
    setError(error);
    setLocalGoogleUser(null);
  };

  const handleLogout = () => {
    clearStoredUser();
    setLocalGoogleUser(null);
    setError('');
    // Optionally redirect to home or login page
    window.location.href = '/';
  };

  // If Google auth is required
  if (requireGoogleAuth) {
    // Show loading spinner while checking authentication
    if (loading || authLoading) {
      return (
        <div className="relative min-h-screen">
          <AnimatedBackground />
          <div className="relative flex items-center justify-center min-h-screen">
            <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
          </div>
        </div>
      );
    }

    // If user is authenticated and is admin, show the protected content
    if (localGoogleUser && localGoogleUser.isAdmin) {
      return children || <Outlet />;
    }

    // Show login page for unauthenticated users or non-admin users
    return (
      <div className="relative min-h-screen">
        <AnimatedBackground />
        
        <div className="relative flex items-center justify-center min-h-screen p-4">
          <div className="w-full max-w-md">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-200 dark:border-gray-700">
              
              {/* Header */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🔒</span>
                </div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Admin Access Required
                </h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  Please sign in with your admin Google account to access the Data Dashboard
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <div className="flex items-center gap-2">
                    <span className="text-red-500 text-sm">⚠️</span>
                    <p className="text-red-700 dark:text-red-300 text-sm">{error}</p>
                  </div>
                </div>
              )}

              {/* Google Login */}
              <div className="mb-6">
                <GoogleLogin 
                  onSuccess={handleLoginSuccess}
                  onError={handleLoginError}
                />
              </div>

              {/* Info */}
              <div className="text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Only authorized admin accounts can access this area.
                </p>
              </div>

              {/* Back to Home */}
              <div className="mt-6 text-center">
                <a 
                  href="/"
                  className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
                >
                  ← Back to Home
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback to original auth logic for non-Google protected routes
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return children || <Outlet />;
}
