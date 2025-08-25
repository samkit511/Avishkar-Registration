import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

const AdminRoute = () => {
  const { role } = useAuth();

  if (role === null) {
    return <div>Loading...</div>;
  }

  return role === 'admin' ? <Outlet /> : <Navigate to="/login" replace />;
};

export default AdminRoute;
