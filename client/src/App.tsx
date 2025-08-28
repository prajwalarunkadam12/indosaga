import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState } from "react";
import Auth0ProviderWrapper from "@/components/auth0-provider";
import { isAuth0Configured } from "@/lib/auth0-config";

import Navigation from "@/components/navigation";
import CartModal from "@/components/cart-modal";
import WishlistModal from "@/components/wishlist-modal";
import ScrollToTop from "@/components/scroll-to-top";
import AuthRedirectHandler from "@/components/auth-redirect-handler";
import Home from "@/pages/home";
import Products from "@/pages/products";
import Cart from "@/pages/cart";
import Wishlist from "@/pages/wishlist";
import Profile from "@/pages/profile";
import About from "@/pages/about";
import Contact from "@/pages/contact";
import Deals from "@/pages/deals";
import Login from "@/pages/login";
import Callback from "@/pages/callback";

import NotFound from "@/pages/not-found";
import AddressPage from "@/pages/address";
import PaymentPage from "@/pages/payment";
import UPIPaymentPage from "@/pages/payment-upi";
import CardPaymentPage from "@/pages/payment-card";
import QRPaymentPage from "@/pages/payment-qr";
import CODPaymentPage from "@/pages/payment-cod";
import PaymentSuccessPage from "@/pages/payment-success";
import OrderSuccessPage from "@/pages/order-success";
import CheckoutPage from "@/pages/checkout";

function AppContent() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);

  // Always show the main application without authentication
  return (
    <div className="min-h-screen bg-warmWhite">
      <Navigation 
        onCartClick={() => setIsCartOpen(true)}
        onWishlistClick={() => setIsWishlistOpen(true)}
      />
      
      <main>
        <Switch>
        <Route path="/" component={Home} />
        <Route path="/products" component={Products} />
        <Route path="/cart" component={Cart} />
        <Route path="/wishlist" component={Wishlist} />
        <Route path="/profile" component={Profile} />
        <Route path="/orders" component={Profile} />
        <Route path="/about" component={About} />
        <Route path="/contact" component={Contact} />
        <Route path="/deals" component={Deals} />
        
        {/* Auth Routes */}
        <Route path="/login" component={Login} />
        <Route path="/callback" component={Callback} />
        
        {/* Checkout Flow Routes */}
        <Route path="/checkout" component={CheckoutPage} />
        <Route path="/address" component={AddressPage} />
        <Route path="/payment" component={PaymentPage} />
        <Route path="/payment/upi" component={UPIPaymentPage} />
        <Route path="/payment/card" component={CardPaymentPage} />
        <Route path="/payment/qr" component={QRPaymentPage} />
        <Route path="/payment/cod" component={CODPaymentPage} />
        <Route path="/payment/success" component={PaymentSuccessPage} />
        <Route path="/order-success" component={OrderSuccessPage} />
        
        <Route component={NotFound} />
        </Switch>
      </main>

      <CartModal 
        isOpen={isCartOpen} 
        onClose={() => setIsCartOpen(false)} 
      />
      <WishlistModal 
        isOpen={isWishlistOpen} 
        onClose={() => setIsWishlistOpen(false)} 
      />
      <ScrollToTop />
      <AuthRedirectHandler />
      
      <Toaster />
    </div>
  );
}

function App() {
  const isAuth0Ready = isAuth0Configured();
  
  if (isAuth0Ready) {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Auth0ProviderWrapper>
            <AppContent />
          </Auth0ProviderWrapper>
        </TooltipProvider>
      </QueryClientProvider>
    );
  }
  
  // Fallback without Auth0
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
