import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { Button } from "../ui/button";
import { LoadingSpinner } from "../ui/loading-spinner";
import { clearStoredUser, getStoredUser } from "../auth/GoogleLogin";

export function Header() {
  const { session, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [googleUser, setGoogleUser] = useState(null);
  
  // Check if user is logged in via Google OAuth on component mount and updates
  useEffect(() => {
    const checkGoogleUser = () => {
      const storedUser = getStoredUser();
      setGoogleUser(storedUser);
    };
    
    checkGoogleUser();
    
    // Check periodically in case user logs in/out in another tab
    const interval = setInterval(checkGoogleUser, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      // Clear Google OAuth data if user is logged in via Google
      if (googleUser) {
        clearStoredUser();
        setGoogleUser(null); // Update local state immediately
      }
      // Also clear regular auth context
      await logout();
      navigate("/", { replace: true }); // Redirect to home instead of login
    } catch (e) {
      console.error("Unexpected logout error:", e);
    } finally {
      setLoggingOut(false);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  const navLinks = [
    { path: "/", label: "Home", icon: "🏠" },
    { path: "/register", label: "Student Registration", icon: "📝", highlight: true },
    { path: "/alumni", label: "Alumni", icon: "🎓" },
    { path: "/data", label: "Data", icon: "📊" },
    ...(user?.role === 'admin' ? [{ path: "/admin", label: "Admin", icon: "⚙️", admin: true }] : []),
  ];

  return (
    <>
      <header className="sticky top-0 z-50 backdrop-blur-lg border-b border-white/10 shadow-xl" style={{ background: 'linear-gradient(90deg, #1F324B 0%, #243548 50%, #2A3F55 100%)' }}>
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo Section */}
            <Link to="/" className="flex items-center gap-4 group">
              <div className="relative h-14 w-14 rounded-xl bg-white p-2 shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
                <img 
                  src="/av_logo.svg" 
                  alt="AVISHKAR" 
                  className="h-full w-full object-contain"
                  style={{ 
                    imageRendering: 'crisp-edges',
                    maxWidth: '100%',
                    maxHeight: '100%',
                    filter: 'contrast(1.2) saturate(1.1)'
                  }}
                  loading="eager"
                />
              </div>
              <div className="hidden md:block">
                <div className="text-white font-bold text-xl tracking-wide">
                  AVISHKAR
                </div>
                <div className="text-sm font-medium" style={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                  Innovation & Incubation
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-2">
              {navLinks.map(({ path, label, icon, highlight, admin }) => (
                <Link
                  key={path}
                  to={path}
                  className={`
                    relative px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 flex items-center gap-2
                    ${
                      highlight
                        ? "bg-white shadow-lg hover:shadow-xl transform hover:scale-105 text-white" 
                          + " hover:bg-gray-50"
                        : admin
                        ? "bg-blue-600/80 shadow-lg hover:shadow-xl transform hover:scale-105 text-white" 
                          + " hover:bg-blue-700"
                        : isActive(path)
                        ? "text-white shadow-md"
                        : "hover:text-white hover:bg-white/10 text-white opacity-80"
                    }
                  `}
                  style={{
                    backgroundColor: highlight ? '#1F324B' : admin ? '#2563eb' : (isActive(path) ? '#4F5D6D' : 'transparent')
                  }}
                >
                  <span className="text-base">{icon}</span>
                  {label}
                  {admin && <span className="text-xs bg-white/20 px-1 rounded">Admin</span>}
                </Link>
              ))}
            </div>

            {/* User Menu & Controls */}
            <div className="flex items-center gap-3">
              {(session || googleUser) ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center px-3 py-2 rounded-lg bg-white/10 text-white text-sm">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2" />
                    {googleUser ? 'admin' : (user?.email?.split('@')[0] ?? 'User')}
                  </div>
                  <Button 
                    onClick={handleLogout} 
                    disabled={loggingOut}
                    className="bg-red-500/80 hover:bg-red-600 text-white border-0 px-4 py-2 rounded-lg transition-all duration-300 hover:shadow-lg"
                  >
                    {loggingOut ? <LoadingSpinner size="sm" /> : "Logout"}
                  </Button>
                </div>
              ) : (
                <Link 
                  to="/login" 
                  className="px-4 py-2 rounded-lg bg-white/10 text-white hover:bg-white/20 transition-all duration-300 flex items-center gap-2"
                >
                  <span>🔑</span> Login
                </Link>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-300"
              >
                <div className="w-6 h-6 flex flex-col justify-center items-center">
                  <span className={`block w-5 h-0.5 bg-white transition-transform duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
                  <span className={`block w-5 h-0.5 bg-white mt-1 transition-opacity duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`} />
                  <span className={`block w-5 h-0.5 bg-white mt-1 transition-transform duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
                </div>
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div className="absolute top-20 left-0 right-0 bg-gray-900 border-b shadow-xl animate-fadeInUp">
            <div className="container mx-auto px-4 py-6">
              <div className="flex flex-col space-y-4">
                {navLinks.map(({ path, label, icon, highlight, admin }) => (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 text-white"
                    style={{
                      backgroundColor: highlight ? '#1F324B' : admin ? '#2563eb' : (isActive(path) ? '#4F5D6D' : 'transparent'),
                      color: highlight || admin || isActive(path) ? 'white' : '#D1D5DB'
                    }}
                  >
                    <span className="text-xl">{icon}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{label}</span>
                      {admin && <span className="text-xs bg-white/20 px-1 rounded">Admin</span>}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
