import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';


const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // Debug logging - check browser console
  console.log('AdminRoute Check:', { isAuthenticated, user, role: user?.role });

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'ROLE_ADMIN') {
    console.log('Access denied - role mismatch. Expected: ROLE_ADMIN, Got:', user?.role);
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default AdminRoute;
