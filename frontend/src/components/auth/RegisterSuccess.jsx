import { Link, useLocation, useNavigate } from 'react-router-dom';

const RegisterSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';

  const handleVerifyNow = () => {
    navigate(`/verify-email?email=${encodeURIComponent(email)}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">Check Your Email!</h2>
        
        <p className="text-gray-600 mb-4">
          We've sent a verification code to:
        </p>
        
        <p className="font-medium text-blue-600 mb-6">{email || 'your email'}</p>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 text-left">
          <h3 className="font-medium text-blue-900 mb-2">📧 Check your inbox</h3>
          <p className="text-sm text-blue-800">
            Enter the 6-digit verification code we sent to verify your email address.
          </p>
        </div>

        <button
          onClick={handleVerifyNow}
          className="w-full btn-primary py-3 mb-4"
        >
          Enter Verification Code
        </button>

        <p className="text-sm text-gray-500 mb-2">
          Didn't receive the email? Check your spam folder
        </p>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <Link
            to="/login"
            className="text-gray-600 hover:text-gray-700"
          >
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterSuccess;
