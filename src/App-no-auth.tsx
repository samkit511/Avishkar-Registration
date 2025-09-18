import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import "./styles/image-optimization.css";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Alumni from './pages/Alumni'
import Dashboard from './pages/Dashboard'
import Login from "./pages/Login";
import SignUp from "./pages/SignUp";
import PaymentSuccess from './pages/PaymentSuccess';
import SecurityDashboard from './pages/SecurityDashboard';
import NotFound from "./pages/NotFound";

// Temporarily disable authentication requirements
function App() {
  return (
    <Router>
      <Routes>
        {/* Admin Dashboard - No authentication required for testing */}
        <Route path="/admin" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <Dashboard />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/admin/security" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <SecurityDashboard />
            </main>
            <Footer />
          </div>
        } />
        
        {/* Main Site Routes with Header and Footer */}
        <Route path="/" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <Home />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/register" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <Register />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/login" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <Login />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/signup" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <SignUp />
            </main>
            <Footer />
          </div>
        } />
        <Route path="/alumni" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <Alumni />
            </main>
            <Footer />
          </div>
        } />
        
        {/* Payment Routes */}
        <Route path="/payment/success" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <PaymentSuccess />
            </main>
            <Footer />
          </div>
        } />
        
        {/* 404 Not Found */}
        <Route path="*" element={
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow">
              <NotFound />
            </main>
            <Footer />
          </div>
        } />
      </Routes>
    </Router>
  );
}

export default App;