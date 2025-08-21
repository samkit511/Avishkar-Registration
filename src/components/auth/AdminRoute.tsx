import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const AdminRoute = () => {
  const { role } = useAuth();

  if (role === null) {
    // Still loading role, you can show a loader here
    return <div>Loading...</div>;
  }

  return role === 'admin' ? <Outlet /> : <Navigate to="/" />;
};

export default AdminRoute;
