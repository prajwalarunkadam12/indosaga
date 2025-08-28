import { useAuth0 } from '@auth0/auth0-react';
import { useEffect } from 'react';
import { useLocation } from 'wouter';

export default function Callback() {
  const { isAuthenticated, isLoading, error, user } = useAuth0();
  const [location, navigate] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (error) {
        console.error('Auth0 error:', error);
        navigate('/login');
        return;
      }

      if (isAuthenticated && user) {
        // Handle pending actions after authentication
        const pendingAction = sessionStorage.getItem('pendingAction');
        const pendingProductId = sessionStorage.getItem('pendingProductId');
        const returnUrl = sessionStorage.getItem('returnUrl');
        
        if (pendingAction && pendingProductId) {
          sessionStorage.removeItem('pendingAction');
          sessionStorage.removeItem('pendingProductId');
          
          if (pendingAction === 'buy-now') {
            navigate(`/address?product=${pendingProductId}`);
          } else if (pendingAction === 'add-to-cart') {
            navigate('/cart');
          }
        } else if (pendingAction === 'checkout') {
          sessionStorage.removeItem('pendingAction');
          navigate('/address');
        } else if (returnUrl) {
          sessionStorage.removeItem('returnUrl');
          navigate(returnUrl);
        } else {
          navigate('/');
        }
      }
    }
  }, [isAuthenticated, isLoading, error, user, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-warmWhite flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-darkBrown mb-2">Completing Authentication</h2>
          <p className="text-gray-600">Please wait while we sign you in...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-warmWhite flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-darkBrown mb-2">Authentication Error</h2>
          <p className="text-gray-600 mb-4">There was a problem signing you in.</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warmWhite flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}