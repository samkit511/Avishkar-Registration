import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { GoogleOAuthProvider } from '@react-oauth/google';
import "./styles/image-optimization.css";
import { AuthProvider } from "./contexts/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary-Safe";
import ProtectedRoute from "./components/auth/ProtectedRoute";

// Step 1: Start with just Home page components
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import Home from "./pages/Home";

// Step 2: Add Register component (using simple version first)
import RegisterSimple from "./pages/Register-Simple";

// Restored components
import Alumni from './pages/Alumni';
import Data from './pages/Data';

// We'll add these back one by one after testing
// import AdminRoute from "./components/auth/AdminRoute";
// import Dashboard from './pages/Dashboard'
import Login from "./pages/Login";
// import SignUp from "./pages/SignUp";
// import PaymentSuccess from './pages/PaymentSuccess';
// import SecurityDashboard from './pages/SecurityDashboard';
// import NotFound from "./pages/NotFound";

function App() {
  // Use a temporary client ID for development - you'll need to get a real one from Google Cloud Console
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "your-google-client-id-here.googleusercontent.com";
  
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <AuthProvider>
        <Router>
        <Routes>
          {/* Step 1: Only Home page - Let's verify this works */}
          <Route path="/" element={
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-grow">
                <Home />
              </main>
              <Footer />
            </div>
          } />
          
          {/* Step 2: Add Register page with actual component (wrapped in ErrorBoundary) */}
          <Route path="/register" element={
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-grow">
                <ErrorBoundary>
                  <RegisterSimple />
                </ErrorBoundary>
              </main>
              <Footer />
            </div>
          } />
          
          <Route path="/alumni" element={
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-grow">
                <ErrorBoundary>
                  <Alumni />
                </ErrorBoundary>
              </main>
              <Footer />
            </div>
          } />
          
          <Route path="/data" element={
            <ProtectedRoute requireGoogleAuth={true}>
              <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-grow">
                  <ErrorBoundary>
                    <Data />
                  </ErrorBoundary>
                </main>
                <Footer />
              </div>
            </ProtectedRoute>
          } />
          
          <Route path="/login" element={
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-grow">
                <ErrorBoundary>
                  <Login />
                </ErrorBoundary>
              </main>
              <Footer />
            </div>
          } />
          
          {/* Admin routes temporarily disabled - TypeScript errors in admin components */}
          <Route path="/admin" element={
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-grow p-8 text-center">
                <h1 className="text-3xl font-bold mb-6">🔧 Admin Dashboard</h1>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 max-w-2xl mx-auto">
                  <p className="text-yellow-800 mb-4">⚠️ Admin panel temporarily disabled</p>
                  <p className="text-yellow-700 text-sm">The admin panel has TypeScript errors that are being resolved. The registration form is fully functional.</p>
                  <div className="mt-6 space-x-4">
                    <a href="/" className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors">← Back to Home</a>
                    <a href="/register" className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition-colors">Test Registration Form →</a>
                  </div>
                </div>
              </main>
              <Footer />
            </div>
          } />
          
          <Route path="*" element={
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-grow p-8">
                <h1 className="text-3xl font-bold">❌ Page Not Found</h1>
                <p className="text-gray-600 mt-4">The page you're looking for doesn't exist.</p>
                <a href="/" className="text-blue-500 underline mt-4 inline-block">← Back to Home</a>
              </main>
              <Footer />
            </div>
          } />
        </Routes>
        </Router>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;
