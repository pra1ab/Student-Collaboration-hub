import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const TeacherRoute = ({ children }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'ROLE_TEACHER') {
    // Redirect based on role
    if (user?.role === 'ROLE_ADMIN') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default TeacherRoute;
