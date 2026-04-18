import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginSuccess, loginFailure } from '../../redux/slices/authSlice';
import authService from '../../services/authService';


const OAuth2RedirectHandler = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleOAuth = async () => {
      const { token, error } = authService.handleOAuthRedirect();

      if (error) {
        dispatch(loginFailure(error));
        navigate('/login', { state: { error: `OAuth2 login failed: ${error}` } });
        return;
      }

      if (token) {
        try {
          // Store token in localStorage
          localStorage.setItem('token', token);

          // Fetch user details
          const user = await authService.getCurrentUser();
          
          dispatch(loginSuccess({
            accessToken: token,
            userId: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
          }));

          // Redirect based on role
          let redirectPath = '/dashboard';
          if (user.role === 'ROLE_ADMIN') {
            redirectPath = '/admin';
          } else if (user.role === 'ROLE_TEACHER') {
            redirectPath = '/teacher';
          }
          navigate(redirectPath);
        } catch (err) {
          console.error('Error fetching user after OAuth:', err);
          dispatch(loginFailure('Failed to complete OAuth login'));
          navigate('/login', { state: { error: 'Failed to complete login. Please try again.' } });
        }
      } else {
        navigate('/login');
      }
    };

    handleOAuth();
  }, [dispatch, navigate, location]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Completing sign in...</p>
      </div>
    </div>
  );
};

export default OAuth2RedirectHandler;
