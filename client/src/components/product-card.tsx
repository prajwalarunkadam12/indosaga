import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, X, CreditCard, Smartphone, Building, Truck, CheckCircle } from "lucide-react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth0 } from "@auth0/auth0-react";

import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  showDealBadge?: boolean;
}

export default function ProductCard({ product, showDealBadge = false }: ProductCardProps) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth0();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);
  const [showOrderConfirm, setShowOrderConfirm] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    email: '',
    contact: '',
    address: '',
    city: '',
    district: '',
    state: '',
    pincode: ''
  });

  const addToCartMutation = useMutation({
    mutationFn: async () => {
      // Redirect to login if not authenticated
      if (!isAuthenticated) {
        // Store current action in session storage to redirect back after login
        sessionStorage.setItem('pendingAction', 'add-to-cart');
        sessionStorage.setItem('pendingProductId', product.id);
        window.location.href = '/login';
        return { success: false, redirected: true };
      }

      // User is authenticated, add to cart normally
      await apiRequest("POST", "/api/cart", { 
        productId: product.id,
        quantity: 1
      });
      return { success: true, localStorage: false };
    },
    onSuccess: (result) => {
      if (result?.redirected) {
        return; // Don't show toast if redirected to login
      }
      
      if (result && !result.localStorage) {
        queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      }
      // Trigger a window event to notify cart page to refresh
      window.dispatchEvent(new Event('cartUpdated'));
      
      toast({
        title: "Added to cart",
        description: `${product.name} has been added to your cart.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add item to cart. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addToWishlistMutation = useMutation({
    mutationFn: async () => {
      try {
        if (isInWishlist) {
          await apiRequest("DELETE", `/api/wishlist/${product.id}`);
        } else {
          await apiRequest("POST", "/api/wishlist", { 
            productId: product.id
          });
        }
      } catch (error: any) {
        if (error.message?.includes('Authentication required') || error.message?.includes('401')) {
          // User not logged in - use local storage for wishlist
          const localWishlist = JSON.parse(localStorage.getItem('localWishlist') || '[]');
          
          if (isInWishlist) {
            const updatedWishlist = localWishlist.filter((item: any) => item.productId !== product.id);
            localStorage.setItem('localWishlist', JSON.stringify(updatedWishlist));
          } else {
            localWishlist.push({
              productId: product.id,
              product: product
            });
            localStorage.setItem('localWishlist', JSON.stringify(localWishlist));
          }
          return;
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wishlist"] });
      setIsInWishlist(!isInWishlist);
      toast({
        title: isInWishlist ? "Removed from wishlist" : "Added to wishlist",
        description: `${product.name} has been ${isInWishlist ? "removed from" : "added to"} your wishlist.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update wishlist. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleBuyNow = () => {
    // Redirect to login if not authenticated
    if (!isAuthenticated) {
      // Store current action in session storage to redirect back after login
      sessionStorage.setItem('pendingAction', 'buy-now');
      sessionStorage.setItem('pendingProductId', product.id);
      window.location.href = '/login';
      return;
    }
    
    // Pre-fill user information if available
    if (user && (!customerDetails.name || !customerDetails.email)) {
      setCustomerDetails({
        ...customerDetails,
        name: user.name || `${user.given_name || ''} ${user.family_name || ''}`.trim(),
        email: user.email || '',
      });
    }
    
    // Show customer details form for authenticated users
    setShowCustomerForm(true);
  };

  const handleCustomerFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerDetails.name || !customerDetails.email || !customerDetails.contact || !customerDetails.address || !customerDetails.city || !customerDetails.district || !customerDetails.state || !customerDetails.pincode) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }
    setShowCustomerForm(false);
    // Show payment options modal
    setShowPaymentOptions(true);
  };

  const handleDirectRazorpayPayment = async () => {
    try {
      // Create Razorpay order directly
      const response = await fetch('/api/create-razorpay-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(displayPrice),
          currency: 'INR'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create payment order');
      }

      const orderData = await response.json();

      // Load Razorpay script if not already loaded
      if (!window.Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => initializeRazorpay(orderData);
        document.body.appendChild(script);
      } else {
        initializeRazorpay(orderData);
      }
    } catch (error) {
      toast({
        title: "Payment Failed",
        description: "Unable to initialize payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const initializeRazorpay = (orderData: any) => {
    const options = {
      key: 'rzp_live_N26qRnrQF5mIJI', // Your Razorpay key
      amount: orderData.amount,
      currency: orderData.currency,
      name: 'IndoSaga Furniture',
      description: product.name,
      order_id: orderData.id,
      prefill: {
        name: customerDetails.name,
        email: customerDetails.email,
        contact: customerDetails.contact,
      },
      notes: {
        address: customerDetails.address,
        product_id: product.id,
        product_name: product.name
      },
      theme: {
        color: '#D97706' // Amber-orange color matching logo theme
      },
      handler: function (response: any) {
        handlePaymentSuccess(response);
      },
      modal: {
        ondismiss: function() {
          console.log('Payment modal dismissed');
        }
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const handlePaymentMethod = (method: string) => {
    setSelectedPaymentMethod(method);
    setShowPaymentOptions(false);
    
    if (method === 'cod') {
      handleCODOrder();
    } else {
      handleDirectRazorpayPayment();
    }
  };

  const handleCODOrder = async () => {
    try {
      const orderData = {
        customerName: customerDetails.name,
        customerEmail: customerDetails.email,
        customerPhone: customerDetails.contact,
        shippingAddress: `${customerDetails.address}, ${customerDetails.city}, ${customerDetails.district}, ${customerDetails.state}`,
        pincode: customerDetails.pincode,
        paymentMethod: "cod",
        total: parseFloat(displayPrice) + 99, // Add COD fee
        orderItems: [{
          productId: product.id,
          quantity: 1,
          price: displayPrice
        }]
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const order = await response.json();
        setOrderDetails({
          ...order,
          paymentMethod: 'cod',
          product: product,
          customerDetails: {
            name: customerDetails.name,
            email: customerDetails.email,
            contact: customerDetails.contact,
            address: customerDetails.address,
            city: customerDetails.city,
            district: customerDetails.district,
            state: customerDetails.state,
            pincode: customerDetails.pincode
          }
        });
        setShowOrderConfirm(true);
        // Reset form
        setCustomerDetails({ name: '', email: '', contact: '', address: '', city: '', district: '', state: '', pincode: '' });
      } else {
        throw new Error('Failed to place order');
      }
    } catch (error) {
      toast({
        title: "Order Failed",
        description: "Failed to place your order. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handlePaymentSuccess = async (paymentData: any) => {
    try {
      // Create final order after successful payment
      const orderData = {
        customerName: customerDetails.name,
        customerEmail: customerDetails.email,
        customerPhone: customerDetails.contact,
        shippingAddress: customerDetails.address,
        pincode: "110001",
        paymentMethod: "online",
        paymentId: paymentData.razorpay_payment_id,
        razorpayOrderId: paymentData.razorpay_order_id,
        razorpayPaymentId: paymentData.razorpay_payment_id,
        razorpaySignature: paymentData.razorpay_signature,
        total: parseFloat(displayPrice),
        orderItems: [{
          productId: product.id,
          quantity: 1,
          price: displayPrice
        }]
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const order = await response.json();
        setOrderDetails({
          ...order,
          paymentMethod: 'online',
          product: product,
          customerDetails: {
            name: customerDetails.name,
            email: customerDetails.email,
            contact: customerDetails.contact,
            address: customerDetails.address,
            city: customerDetails.city,
            district: customerDetails.district,
            state: customerDetails.state,
            pincode: customerDetails.pincode
          }
        });
        setShowOrderConfirm(true);
        // Reset form
        setCustomerDetails({ name: '', email: '', contact: '', address: '', city: '', district: '', state: '', pincode: '' });
      } else {
        throw new Error('Failed to create order');
      }
    } catch (error) {
      toast({
        title: "Order Creation Failed",
        description: "Payment was successful but order creation failed. Please contact support.",
        variant: "destructive",
      });
    }
  };

  const displayPrice = product.isDeal && product.dealPrice ? product.dealPrice : product.price;
  const hasDiscount = product.originalPrice && product.originalPrice !== product.price;

  return (
    <>
    <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover-lift group relative">
      {showDealBadge && product.isDeal && (
        <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold z-10">
          {product.dealPrice === "1.00" ? "₹1 DEAL" : "DEAL"}
        </div>
      )}
      
      <div className="aspect-w-16 aspect-h-12 overflow-hidden">
        <img 
          src={product.imageUrl || "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"} 
          alt={product.name}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-display font-semibold text-darkBrown mb-2" data-testid={`product-name-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-gray-600 mb-4 line-clamp-2" data-testid={`product-description-${product.id}`}>
          {product.description || "No description available"}
        </p>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl font-bold text-primary" data-testid={`product-price-${product.id}`}>
              ₹{displayPrice}
            </span>
            {hasDiscount && (
              <span className="text-lg text-gray-500 line-through" data-testid={`product-original-price-${product.id}`}>
                ₹{product.originalPrice}
              </span>
            )}
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => addToWishlistMutation.mutate()}
            disabled={addToWishlistMutation.isPending}
            className={`p-2 ${isInWishlist ? "text-red-500" : "text-gray-400"} hover:text-red-500`}
            data-testid={`button-wishlist-${product.id}`}
          >
            <Heart className={`h-5 w-5 ${isInWishlist ? "fill-current" : ""}`} />
          </Button>
        </div>

        {product.isDeal && product.stock && (
          <div className="text-sm text-gray-600 mb-4">
            <span data-testid={`product-stock-${product.id}`}>{product.stock}</span> left
          </div>
        )}
        
        <div className="flex space-x-2">
          <Button
            onClick={() => addToCartMutation.mutate()}
            disabled={addToCartMutation.isPending}
            className="flex-1 bg-primary text-white hover:bg-opacity-90 transition-opacity"
            data-testid={`button-add-to-cart-${product.id}`}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
          </Button>
          <Button
            onClick={handleBuyNow}
            disabled={addToCartMutation.isPending}
            className="flex-1 wood-texture text-white hover:opacity-90 transition-opacity"
            data-testid={`button-buy-now-${product.id}`}
          >
            Buy Now
          </Button>
        </div>
      </div>
    </div>

    {/* Enhanced Customer Details Form Modal */}
    {showCustomerForm && (
      <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
        <Card className="w-full max-w-md max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl border-0 bg-gradient-to-br from-white via-warmWhite to-white">
          <CardHeader className="flex flex-row items-center justify-between p-6 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
            <div>
              <CardTitle className="text-xl text-darkBrown font-display">Enter Your Details</CardTitle>
              <p className="text-sm text-primary mt-1">Complete your purchase securely</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setShowCustomerForm(false)} className="hover:bg-amber-100 rounded-full">
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[60vh] overflow-y-auto px-6 py-4 space-y-4">
              <form onSubmit={handleCustomerFormSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-darkBrown">Full Name *</label>
                    <Input
                      placeholder="Enter your full name"
                      value={customerDetails.name}
                      onChange={(e) => setCustomerDetails({...customerDetails, name: e.target.value})}
                      required
                      className="rounded-lg border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-darkBrown">Email Address *</label>
                    <Input
                      type="email"
                      placeholder="Enter your email address"
                      value={customerDetails.email}
                      onChange={(e) => setCustomerDetails({...customerDetails, email: e.target.value})}
                      required
                      className="rounded-lg border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-darkBrown">Phone Number *</label>
                    <Input
                      type="tel"
                      placeholder="Enter your phone number"
                      value={customerDetails.contact}
                      onChange={(e) => setCustomerDetails({...customerDetails, contact: e.target.value})}
                      required
                      className="rounded-lg border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-darkBrown">Delivery Address *</label>
                    <Input
                      placeholder="Enter your complete delivery address"
                      value={customerDetails.address}
                      onChange={(e) => setCustomerDetails({...customerDetails, address: e.target.value})}
                      required
                      className="rounded-lg border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-darkBrown">City *</label>
                      <Input
                        placeholder="City"
                        value={customerDetails.city}
                        onChange={(e) => setCustomerDetails({...customerDetails, city: e.target.value})}
                        required
                        className="rounded-lg border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-darkBrown">District *</label>
                      <Input
                        placeholder="District"
                        value={customerDetails.district}
                        onChange={(e) => setCustomerDetails({...customerDetails, district: e.target.value})}
                        required
                        className="rounded-lg border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-darkBrown">State *</label>
                      <Input
                        placeholder="State"
                        value={customerDetails.state}
                        onChange={(e) => setCustomerDetails({...customerDetails, state: e.target.value})}
                        required
                        className="rounded-lg border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-darkBrown">Pincode *</label>
                      <Input
                        placeholder="Pincode"
                        value={customerDetails.pincode}
                        onChange={(e) => setCustomerDetails({...customerDetails, pincode: e.target.value})}
                        required
                        className="rounded-lg border-amber-200 focus:border-amber-400 focus:ring-amber-400"
                      />
                    </div>
                  </div>
                </div>
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-4 rounded-xl border border-amber-100 mt-6">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-darkBrown">Total Amount:</span>
                    <span className="text-2xl font-bold text-primary">₹{displayPrice}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">Inclusive of all taxes</p>
                </div>
                <div className="pt-4 pb-2">
                  <Button type="submit" className="w-full h-12 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-700 hover:via-orange-700 hover:to-amber-800 text-white font-semibold shadow-lg rounded-xl transition-all duration-300">
                    Continue to Payment Options
                  </Button>
                </div>
              </form>
            </div>
          </CardContent>
        </Card>
      </div>
    )}

    {/* Payment Options Modal */}
    {showPaymentOptions && (
      <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 backdrop-blur-sm pt-24">
        <Card className="w-full max-w-md rounded-2xl shadow-2xl border-0 bg-gradient-to-br from-white via-warmWhite to-white mt-4">
          <CardHeader className="text-center p-6 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl text-darkBrown font-display">Choose Payment Method</CardTitle>
              <Button variant="ghost" size="sm" onClick={() => setShowPaymentOptions(false)} className="hover:bg-amber-100 rounded-full">
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="mt-4 p-4 bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl">
              <div className="text-2xl font-bold text-primary">₹{displayPrice}</div>
              <div className="text-sm text-gray-600">Total Amount</div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-3">
              {/* UPI Payment */}
              <Button
                onClick={() => handlePaymentMethod('upi')}
                className="w-full h-14 flex items-center justify-between p-4 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200 rounded-xl text-left transition-all duration-300"
                variant="ghost"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-500 rounded-lg flex items-center justify-center">
                    <Smartphone className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-darkBrown">UPI Payment</div>
                    <div className="text-sm text-gray-600">PhonePe, GooglePay, Paytm</div>
                  </div>
                </div>
                <div className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium">Instant</div>
              </Button>

              {/* Credit/Debit Card */}
              <Button
                onClick={() => handlePaymentMethod('card')}
                className="w-full h-14 flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 border border-orange-200 rounded-xl text-left transition-all duration-300"
                variant="ghost"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg flex items-center justify-center">
                    <CreditCard className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-darkBrown">Credit/Debit Card</div>
                    <div className="text-sm text-gray-600">Visa, MasterCard, RuPay</div>
                  </div>
                </div>
                <div className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">Secure</div>
              </Button>

              {/* Net Banking */}
              <Button
                onClick={() => handlePaymentMethod('netbanking')}
                className="w-full h-14 flex items-center justify-between p-4 bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200 rounded-xl text-left transition-all duration-300"
                variant="ghost"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-amber-600 to-orange-600 rounded-lg flex items-center justify-center">
                    <Building className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-darkBrown">Net Banking</div>
                    <div className="text-sm text-gray-600">All major banks supported</div>
                  </div>
                </div>
                <div className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full font-medium">Trusted</div>
              </Button>

              {/* Cash on Delivery */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-gray-500">Or</span>
                </div>
              </div>
              
              <Button
                onClick={() => handlePaymentMethod('cod')}
                className="w-full h-14 flex items-center justify-between p-4 bg-gradient-to-r from-orange-50 to-amber-100 hover:from-orange-100 hover:to-amber-200 border border-orange-200 rounded-xl text-left transition-all duration-300"
                variant="ghost"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg flex items-center justify-center">
                    <Truck className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-darkBrown">Cash on Delivery</div>
                    <div className="text-sm text-gray-600">Pay when you receive</div>
                  </div>
                </div>
                <div className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">+₹99</div>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )}

    {/* Order Confirmation Modal */}
    {showOrderConfirm && orderDetails && (
      <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4 backdrop-blur-sm pt-24">
        <Card className="w-full max-w-md max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl border-0 bg-gradient-to-br from-white via-warmWhite to-white mt-4">
          <CardHeader className="text-center p-6 bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 relative">
            <Button
              onClick={() => {
                setShowOrderConfirm(false);
                setOrderDetails(null);
              }}
              variant="ghost"
              size="sm"
              className="absolute top-4 right-4 w-8 h-8 p-0 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="h-4 w-4 text-gray-500" />
            </Button>
            <div className="flex flex-col items-center space-y-2">
              <div className="w-16 h-16 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full flex items-center justify-center">
                <CheckCircle className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-xl text-darkBrown font-display">Order Confirmed!</CardTitle>
              <p className="text-sm text-gray-600">Your order has been successfully placed</p>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[60vh] overflow-y-auto px-6 py-4 space-y-6">
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Order ID:</span>
                  <span className="font-mono text-sm font-semibold">{orderDetails.id?.slice(-8)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Payment Method:</span>
                  <span className="text-sm font-medium capitalize">{orderDetails.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Total Amount:</span>
                  <span className="text-lg font-bold text-primary">₹{orderDetails.total}</span>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-darkBrown">Product Details:</h4>
                <div className="flex items-center space-x-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <img 
                    src={product.imageUrl || '/placeholder-furniture.jpg'} 
                    alt={product.name}
                    className="w-12 h-12 object-cover rounded"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{product.name}</div>
                    <div className="text-xs text-gray-600">Qty: 1</div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-darkBrown">Delivery Address:</h4>
                <div className="text-sm text-gray-600 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-3 rounded-lg">
                  <div className="font-medium text-darkBrown">{orderDetails.customerDetails?.name || customerDetails.name}</div>
                  <div>{orderDetails.customerDetails?.address || customerDetails.address}</div>
                  <div>{(orderDetails.customerDetails?.city || customerDetails.city)}, {(orderDetails.customerDetails?.district || customerDetails.district)}</div>
                  <div>{(orderDetails.customerDetails?.state || customerDetails.state)} - {(orderDetails.customerDetails?.pincode || customerDetails.pincode)}</div>
                  <div>Phone: {orderDetails.customerDetails?.contact || customerDetails.contact}</div>
                </div>
              </div>
              
              {orderDetails.paymentMethod === 'cod' && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="text-sm text-orange-800">
                    <strong>Cash on Delivery:</strong> Please keep exact change ready. Our delivery partner will contact you before delivery.
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-6 pt-4 space-y-3">
              <Button 
                onClick={() => {
                  // Generate and download receipt
                  const receiptData = {
                    orderId: orderDetails.id,
                    customerName: orderDetails.customerDetails?.name || customerDetails.name,
                    date: new Date().toLocaleDateString(),
                    items: [{ name: product.name, qty: 1, price: displayPrice }],
                    total: orderDetails.total,
                    paymentMethod: orderDetails.paymentMethod,
                    address: `${orderDetails.customerDetails?.address || customerDetails.address}, ${orderDetails.customerDetails?.city || customerDetails.city}, ${orderDetails.customerDetails?.state || customerDetails.state} - ${orderDetails.customerDetails?.pincode || customerDetails.pincode}`
                  };
                  
                  const receiptText = `
=======================
    ORDER RECEIPT
=======================
Order ID: ${receiptData.orderId?.slice(-8)}
Date: ${receiptData.date}
Customer: ${receiptData.customerName}

ITEMS:
${receiptData.items.map(item => `${item.name} x${item.qty} - ₹${item.price}`).join('\n')}

Total: ₹${receiptData.total}
Payment: ${receiptData.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}

Delivery Address:
${receiptData.address}

Thank you for shopping with us!
=======================
                  `;
                  
                  const blob = new Blob([receiptText], { type: 'text/plain' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `receipt-${orderDetails.id?.slice(-8)}.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                  
                  toast({
                    title: "Receipt Downloaded!",
                    description: "Your order receipt has been downloaded successfully.",
                  });
                }}
                className="w-full h-12 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-700 hover:via-orange-700 hover:to-amber-800 text-white font-semibold shadow-lg rounded-xl border-2 border-amber-200 hover:border-amber-300 transition-all duration-300"
              >
                📥 Download Receipt
              </Button>
              <Button 
                onClick={() => {
                  setShowOrderConfirm(false);
                  setOrderDetails(null);
                }}
                className="w-full h-12 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-700 hover:via-orange-700 hover:to-amber-800 text-white font-semibold shadow-lg rounded-xl transition-all duration-300"
              >
                Continue Shopping
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )}

    </>
  );
}
