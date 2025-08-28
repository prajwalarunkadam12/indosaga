import { useAuth0 } from '@auth0/auth0-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, LogIn, ArrowLeft } from 'lucide-react';
import { FaGoogle, FaFacebook } from 'react-icons/fa';
import { Link } from 'wouter';
import { useEffect } from 'react';
import { auth0Config } from '@/lib/auth0-config';

export default function Login() {
  const { loginWithRedirect, isAuthenticated, user, isLoading } = useAuth0();

  // Handle redirect after login
  useEffect(() => {
    if (isAuthenticated && user) {
      // Check for pending actions from product cards
      const pendingAction = sessionStorage.getItem('pendingAction');
      const pendingProductId = sessionStorage.getItem('pendingProductId');
      
      if (pendingAction && pendingProductId) {
        // Clear pending action
        sessionStorage.removeItem('pendingAction');
        sessionStorage.removeItem('pendingProductId');
        
        if (pendingAction === 'buy-now') {
          // Redirect to checkout with the product
          window.location.href = `/checkout?product=${pendingProductId}`;
        } else if (pendingAction === 'add-to-cart') {
          // Add to cart and redirect to cart page
          window.location.href = '/cart';
        }
      } else {
        // No pending action, redirect to home
        window.location.href = '/';
      }
    }
  }, [isAuthenticated, user]);

  const handleGoogleLogin = () => {
    loginWithRedirect({
      authorizationParams: {
        connection: 'google-oauth2'
      }
    });
  };

  const handleFacebookLogin = () => {
    loginWithRedirect({
      authorizationParams: {
        connection: 'facebook'
      }
    });
  };

  const handleEmailLogin = () => {
    loginWithRedirect({
      authorizationParams: {
        connection: 'Username-Password-Authentication'
      }
    });
  };

  const simulateAuthentication = (provider: string, name: string, email: string) => {
    // Store demo user data
    const demoUser = {
      sub: `${provider}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      email,
      given_name: name.split(' ')[0],
      family_name: name.split(' ')[1] || '',
      picture: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=D97706&color=fff`,
      provider
    };
    
    localStorage.setItem('demoUser', JSON.stringify(demoUser));
    
    // Handle pending actions
    const pendingAction = sessionStorage.getItem('pendingAction');
    const pendingProductId = sessionStorage.getItem('pendingProductId');
    
    if (pendingAction && pendingProductId) {
      sessionStorage.removeItem('pendingAction');
      sessionStorage.removeItem('pendingProductId');
      
      if (pendingAction === 'buy-now') {
        window.location.href = `/address?product=${pendingProductId}`;
      } else if (pendingAction === 'add-to-cart') {
        window.location.href = '/cart';
      }
    } else if (pendingAction === 'checkout') {
      sessionStorage.removeItem('pendingAction');
      window.location.href = '/address';
    } else {
      window.location.href = '/';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-warmWhite flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-warmWhite flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warmWhite flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-0 bg-white">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <LogIn className="w-8 h-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-display text-darkBrown">
            Welcome to IndoSaga
          </CardTitle>
          <p className="text-gray-600 mt-2">
            Sign in to continue your furniture shopping experience
          </p>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <Button
            onClick={handleGoogleLogin}
            className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors"
            data-testid="button-google-login"
          >
            <FaGoogle className="w-5 h-5" />
            <span>Continue with Google</span>
          </Button>

          <Button
            onClick={handleFacebookLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors"
            data-testid="button-facebook-login"
          >
            <FaFacebook className="w-5 h-5" />
            <span>Continue with Facebook</span>
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or</span>
            </div>
          </div>

          <Button
            onClick={handleEmailLogin}
            variant="outline"
            className="w-full border-2 border-primary text-primary hover:bg-primary hover:text-white py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors"
            data-testid="button-email-login"
          >
            <Mail className="w-5 h-5" />
            <span>Continue with Email</span>
          </Button>

          <div className="text-center mt-6">
            <Link href="/">
              <Button variant="ghost" className="text-gray-600 hover:text-primary">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>

          <div className="text-xs text-gray-500 text-center mt-4">
            By continuing, you agree to our Terms of Service and Privacy Policy
          </div>
          
          {/* Real Authentication Notice */}
          <div className="text-center mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-700 font-medium">Real Authentication Enabled</p>
            <p className="text-xs text-green-600 mt-1">
              Secure login with your Google, Facebook, or email account
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}