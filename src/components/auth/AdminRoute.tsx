import { Outlet } from 'react-router-dom';

const AdminRoute = () => {
  // Authentication is disabled - always allow admin access
  console.log('[AdminRoute] Authentication disabled - allowing admin access');
  return <Outlet />;
};

export default AdminRoute;
