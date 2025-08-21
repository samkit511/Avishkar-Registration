import { Link, useNavigate } from "react-router-dom";
import { ModeToggle } from "../ModeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";

export function Header() {
  const { session } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <header className="p-4 border-b">
        <nav className="container mx-auto flex justify-between items-center">
            <Link to="/" className="text-xl font-bold">Student Registration</Link>
            <div className="flex items-center gap-4">
                <Link to="/">Home</Link>
                <Link to="/register">Register</Link>
                <Link to="/dashboard">Dashboard</Link>
                {session ? (
                  <Button onClick={handleLogout} variant="ghost">Logout</Button>
                ) : (
                  <Link to="/login">Login</Link>
                )}
                <ModeToggle />
            </div>
        </nav>
    </header>
  )
}
