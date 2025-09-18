import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="text-center">
      <h1 className="text-4xl font-bold">404 - Page Not Found</h1>
      <p className="mt-4">The page you are looking for does not exist.</p>
      <Link to="/" className="mt-6 inline-block hover:underline transition-colors" style={{ color: '#1F324B' }} onMouseEnter={(e) => e.currentTarget.style.color = '#243548'} onMouseLeave={(e) => e.currentTarget.style.color = '#1F324B'}>Go back to Home</Link>
    </div>
  );
}
