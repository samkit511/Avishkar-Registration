import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { AnimatedBackground } from "../components/ui/animated-background";
import GoogleLogin from "../components/auth/GoogleLogin";

export default function Login() {
  const navigate = useNavigate();
  const { session } = useAuth();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Google OAuth handlers
  const handleGoogleLoginSuccess = (user: any) => {
    setErrorMsg(null);
    console.log('[Login] Google OAuth successful:', user.email);
    navigate('/data'); // Redirect to data page after successful login
  };

  const handleGoogleLoginError = (error: string) => {
    setErrorMsg(error);
    console.log('[Login] Google OAuth error:', error);
  };

  return (
    <div className="relative min-h-screen">
      <AnimatedBackground />
      
      <div className="relative flex items-center justify-center min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-lg w-full space-y-12">
          {/* Header */}
          <div className="text-center animate-fadeInUp">
            <Link to="/" className="inline-block mb-12 group hover:scale-105 transition-transform duration-300">
              <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                AVISHKAR
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 font-medium tracking-wide">Innovation Platform</div>
            </Link>
            
            <h2 className="text-5xl font-bold text-gray-900 dark:text-white mb-4 tracking-tight">
              Welcome Back
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-sm mx-auto leading-relaxed">
              Sign in with your Google account to access the admin dashboard
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-lg rounded-3xl shadow-2xl border border-gray-200/50 dark:border-gray-700/50 p-10 animate-slideInUp">
            
            {errorMsg && (
              <div className="mb-8 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300 px-6 py-4 rounded-xl animate-shake" role="alert">
                <span className="block sm:inline font-medium">{errorMsg}</span>
              </div>
            )}

            {/* Google OAuth Button */}
            <GoogleLogin 
              onSuccess={handleGoogleLoginSuccess}
              onError={handleGoogleLoginError}
            />


          </div>

          {/* Footer Links */}
          <div className="text-center space-y-4 animate-fadeInUp">
            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                🔒 Access restricted to authorized admin accounts only
              </p>
              <Link 
                to="/" 
                className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100 font-medium hover:scale-105 transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
