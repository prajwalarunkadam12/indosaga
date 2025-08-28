import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { User, Package, Settings, LogOut, MapPin, Phone, Mail, Save, X, Heart, ShoppingCart, MessageCircle, Receipt } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
// import { useAuth } from "@/contexts/AuthContext";
import type { Order } from "@shared/schema";
import ReceiptModal from "@/components/receipt-modal";

// Extended order type that includes orderItems relation
type OrderWithItems = Order & {
  orderItems?: Array<{
    quantity: number;
    product?: {
      name: string;
    };
  }>;
};

export default function Profile() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [showReceipt, setShowReceipt] = useState<boolean>(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    name: "John Doe",
    email: "john.doe@email.com",
    phone: "+91 98765 43210",
    address: "123 Home Street, Mumbai, Maharashtra 400001"
  });

  // Auto-scroll to orders section if hash is present
  useEffect(() => {
    if (window.location.hash === '#orders') {
      setTimeout(() => {
        const ordersSection = document.getElementById('orders-section');
        if (ordersSection) {
          ordersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // Show a toast message for successful order completion
          toast({
            title: "Order placed successfully!",
            description: "Your order has been confirmed. You can track it below.",
          });
        }
      }, 500); // Small delay to ensure component is fully rendered
    }
  }, [toast]);

  const { data: orders = [], isLoading: ordersLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
  });

  // Check authentication status using React Query (same as navigation)
  const { data: user } = useQuery({
    queryKey: ["/api/auth/me"],
    retry: false,
  });
  
  // Use real user data from Auth0
  const currentUser = {
    name: user ? (user.name || `${user.given_name || ''} ${user.family_name || ''}`.trim() || 'User') : "User",
    email: user?.email || "",
    phone: "", // Will be populated from profile update
    address: "", // Will be populated from profile update
    joinDate: "Recently",
    profileImage: user?.picture
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (data: typeof editForm) => {
      const response = await apiRequest('PUT', '/api/auth/profile', {
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address
      });
      
      return response.json();
    },
    onSuccess: (updatedUser) => {
      toast({
        title: "Profile updated successfully!",
        description: "Your profile information has been saved.",
      });
      setIsEditing(false);
      // Refresh user data queries
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error updating profile",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const handleEditClick = () => {
    setEditForm({
      name: currentUser.name,
      email: currentUser.email,
      phone: currentUser.phone,
      address: currentUser.address
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!editForm.name.trim() || !editForm.email.trim()) {
      toast({
        title: "Please fill in required fields",
        description: "Name and email are required.",
        variant: "destructive",
      });
      return;
    }
    updateProfileMutation.mutate(editForm);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({
      name: currentUser.name,
      email: currentUser.email,
      phone: currentUser.phone,
      address: currentUser.address
    });
  };

  const handleInputChange = (field: keyof typeof editForm, value: string) => {
    setEditForm(prev => ({ ...prev, [field]: value }));
  };

  const handleLogout = () => {
    toast({
      title: "Logged out successfully",
      description: "You have been logged out of your account.",
    });
    window.location.href = '/logout';
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-green-100 text-green-800";
      case "shipped":
        return "bg-blue-100 text-blue-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-gray-100 text-gray-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleViewReceipt = (order: any) => {
    setSelectedOrder(order);
    setShowReceipt(true);
  };

  return (
    <div className="py-20 bg-warmWhite min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold text-darkBrown mb-4">My Profile</h1>
          <p className="text-gray-600">Manage your account and view your orders</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Information */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Profile Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 wood-texture rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden">
                    {currentUser.profileImage ? (
                      <img src={currentUser.profileImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="h-8 w-8 text-white" />
                    )}
                  </div>
                  <h3 className="text-xl font-display font-semibold text-darkBrown" data-testid="profile-name">
                    {currentUser.name}
                  </h3>
                  <p className="text-gray-600">Customer since {currentUser.joinDate}</p>
                  {user?.provider && (
                    <p className="text-sm text-gray-500">Signed in with {user.provider.charAt(0).toUpperCase() + user.provider.slice(1)}</p>
                  )}
                </div>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Name *</label>
                      <Input
                        value={editForm.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder="Enter your name"
                        className="w-full"
                        data-testid="input-edit-name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                      <div className="flex items-center space-x-3">
                        <Mail className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <Input
                          type="email"
                          value={editForm.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          placeholder="Enter your email"
                          className="flex-1"
                          data-testid="input-edit-email"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                      <div className="flex items-center space-x-3">
                        <Phone className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <Input
                          type="tel"
                          value={editForm.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          placeholder="Enter your phone number"
                          className="flex-1"
                          data-testid="input-edit-phone"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                      <div className="flex items-start space-x-3">
                        <MapPin className="h-4 w-4 text-gray-400 flex-shrink-0 mt-3" />
                        <Textarea
                          value={editForm.address}
                          onChange={(e) => handleInputChange('address', e.target.value)}
                          placeholder="Enter your address"
                          rows={3}
                          className="flex-1 resize-none"
                          data-testid="textarea-edit-address"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Mail className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600" data-testid="profile-email">{currentUser.email || "No email provided"}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600" data-testid="profile-phone">{currentUser.phone || "No phone number provided"}</span>
                    </div>
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-4 w-4 text-gray-400 mt-1" />
                      <span className="text-gray-600" data-testid="profile-address">{currentUser.address || "No address provided"}</span>
                    </div>
                  </div>
                )}
                
                {isEditing ? (
                  <div className="flex space-x-2">
                    <Button 
                      onClick={handleSave}
                      disabled={updateProfileMutation.isPending}
                      className="flex-1 bg-primary hover:bg-primary/90 text-white"
                      data-testid="button-save-profile"
                    >
                      {updateProfileMutation.isPending ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                    <Button 
                      onClick={handleCancel}
                      variant="outline"
                      disabled={updateProfileMutation.isPending}
                      className="border-gray-300 text-gray-600 hover:bg-gray-50"
                      data-testid="button-cancel-edit"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Button 
                    onClick={handleEditClick}
                    variant="outline" 
                    className="w-full border-primary text-primary hover:bg-primary hover:text-white transition-colors"
                    data-testid="button-edit-profile"
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Link href="/wishlist">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-darkBrown hover:bg-primary hover:text-white transition-all duration-200"
                    data-testid="button-view-wishlist"
                  >
                    <Heart className="mr-2 h-4 w-4" />
                    View Wishlist
                  </Button>
                </Link>
                <Link href="/cart">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-darkBrown hover:bg-primary hover:text-white transition-all duration-200"
                    data-testid="button-view-cart"
                  >
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    View Cart
                  </Button>
                </Link>
                <Button 
                  onClick={() => {
                    const ordersSection = document.getElementById('orders-section');
                    if (ordersSection) {
                      ordersSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  variant="ghost" 
                  className="w-full justify-start text-darkBrown hover:bg-primary hover:text-white transition-all duration-200"
                  data-testid="button-view-order-history"
                >
                  <Package className="mr-2 h-4 w-4" />
                  View Order History
                </Button>
                <Link href="/contact">
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start text-darkBrown hover:bg-primary hover:text-white transition-all duration-200"
                    data-testid="button-contact-support"
                  >
                    <MessageCircle className="mr-2 h-4 w-4" />
                    Contact Support
                  </Button>
                </Link>
                <Button 
                  onClick={handleLogout}
                  variant="ghost" 
                  className="w-full justify-start text-red-600 hover:bg-red-600 hover:text-white transition-all duration-200"
                  data-testid="button-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Order History */}
          <div className="lg:col-span-2" id="orders-section">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Package className="h-5 w-5" />
                  <span>Order History</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {ordersLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="bg-gray-100 rounded-lg p-4 animate-pulse">
                        <div className="flex justify-between items-start mb-2">
                          <div className="h-4 bg-gray-200 rounded w-32" />
                          <div className="h-6 bg-gray-200 rounded w-20" />
                        </div>
                        <div className="h-4 bg-gray-200 rounded w-48 mb-2" />
                        <div className="h-3 bg-gray-200 rounded w-24" />
                      </div>
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-gray-400 mb-4">
                      <Package className="w-16 h-16 mx-auto" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No orders yet</h3>
                    <p className="text-gray-500 mb-6">Start shopping to see your orders here!</p>
                    <Link href="/products">
                      <Button className="wood-texture text-white" data-testid="button-start-shopping">
                        Start Shopping
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4" data-testid="orders-list">
                    {orders.map((order) => (
                      <div key={order.id} className="bg-beige rounded-lg p-6 hover-lift transition-all">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-2">
                              <h4 className="font-semibold text-darkBrown" data-testid={`order-id-${order.id}`}>
                                Order #{order.id.slice(-8).toUpperCase()}
                              </h4>
                              <Badge className={getStatusColor(order.status || 'pending')} data-testid={`order-status-${order.id}`}>
                                {(order.status || 'pending').charAt(0).toUpperCase() + (order.status || 'pending').slice(1)}
                              </Badge>
                            </div>
                            
                            <p className="text-gray-600 mb-2" data-testid={`order-items-${order.id}`}>
                              {order.orderItems?.length || 0} items - ₹{order.total}
                            </p>
                            
                            <p className="text-sm text-gray-500" data-testid={`order-date-${order.id}`}>
                              Placed on {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                              }) : 'Unknown date'}
                            </p>

                            {order.orderItems && order.orderItems.length > 0 && (
                              <div className="mt-3">
                                <div className="flex flex-wrap gap-2">
                                  {order.orderItems.slice(0, 3).map((item: any, index: number) => (
                                    <div key={index} className="flex items-center space-x-2 bg-white rounded-lg px-3 py-1">
                                      <span className="text-sm text-gray-600">
                                        {item.product?.name || "Product"} x{item.quantity}
                                      </span>
                                    </div>
                                  ))}
                                  {order.orderItems.length > 3 && (
                                    <div className="bg-white rounded-lg px-3 py-1">
                                      <span className="text-sm text-gray-600">
                                        +{order.orderItems.length - 3} more
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                          
                          <div className="flex flex-col sm:flex-row gap-2">
                            <Button 
                              onClick={() => handleViewReceipt(order)}
                              variant="outline" 
                              size="sm"
                              className="border-primary text-primary hover:bg-primary hover:text-white transition-all duration-200"
                              data-testid={`button-view-receipt-${order.id}`}
                            >
                              <Receipt className="w-4 h-4 mr-1" />
                              Receipt
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="border-primary text-primary hover:bg-primary hover:text-white transition-all duration-200"
                              data-testid={`button-track-order-${order.id}`}
                            >
                              Track Order
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="text-darkBrown hover:bg-primary hover:text-white transition-all duration-200"
                              data-testid={`button-view-details-${order.id}`}
                            >
                              View Details
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      <ReceiptModal 
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        orderData={selectedOrder}
      />
    </div>
  );
}
