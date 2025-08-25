import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ModeToggle } from "../ModeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

export function Header() {
  const { session, user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    console.log('[Logout] Initiating logout...');
    try {
      await logout();
      console.log('[Logout] Local state cleared, navigating to /login');
      navigate("/login", { replace: true });
    } catch (e) {
      console.error("Unexpected logout error:", e);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header
      className="bg-gradient-to-r from-blue-600 via-blue-500 to-sky-500 text-white h-16 shadow-sm"
      style={{
        height: 108,
        background: "linear-gradient(90deg, #2563eb 0%, #3b82f6 50%, #38bdf8 100%)",
        color: "#fff",
      }}
    >
      <nav className="container mx-auto flex justify-between items-center h-full" style={{ height: '100%' }}>
        <div className="flex items-center gap-3 min-w-0 h-full">
          <div className="h-24 w-48 rounded bg-white/80 p-1 overflow-hidden flex items-center justify-center">
            <img src="/av_logo.svg" alt="AVISHKAR" className="h-full w-full object-contain [transform:scale(1.0)] [transform-origin:center]" />
          </div>
          <div className="flex items-center gap-3 min-w-0 h-full">
            <span className="truncate max-w-[12rem] sm:max-w-[18rem] md:max-w-[26rem] text-sm md:text-base font-extrabold leading-tight">
              AVISHKAR Center of Innovation & Incubation
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-3 h-full">
          <Link to="/" className="h-10 px-3 rounded bg-white/15 hover:bg-white/25 transition-colors text-xs md:text-sm flex items-center">Home</Link>
          <Link to="/register" className="h-10 px-3 rounded bg-white text-blue-700 font-semibold hover:bg-sky-50 transition-colors text-xs md:text-sm flex items-center">Register</Link>
          <Link to="/dashboard" className="h-10 px-3 rounded bg-white/15 hover:bg-white/25 transition-colors text-xs md:text-sm flex items-center">Dashboard</Link>
          {session ? (
            <>
              <div className="hidden sm:flex items-center h-10 px-3 rounded bg-white/15 text-white text-xs md:text-sm">
                {user?.email ?? 'Signed in'}
              </div>
              <Button onClick={handleLogout} disabled={loggingOut} variant="secondary" className="h-10 px-3 bg-white/15 hover:bg-white/25 text-white border-0 text-xs md:text-sm">
                Logout
              </Button>
            </>
          ) : (
            <Link to="/login" className="h-10 px-3 rounded bg-white/15 hover:bg-white/25 transition-colors text-xs md:text-sm flex items-center">Login</Link>
          )}
          <div className="h-10 w-10 flex items-center justify-center">
            <ModeToggle />
          </div>
        </div>
      </nav>
    </header>
  )
}
