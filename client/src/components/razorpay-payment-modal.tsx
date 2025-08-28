import React, { useState } from 'react';
import { X, Smartphone, QrCode, CreditCard, Wallet, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RazorpayPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMethod: (method: string) => void;
  total: number;
  phoneNumber?: string;
}

export default function RazorpayPaymentModal({ 
  isOpen, 
  onClose, 
  onSelectMethod, 
  total,
  phoneNumber = "8860009032"
}: RazorpayPaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [showCodConfirmation, setShowCodConfirmation] = useState<boolean>(false);

  if (!isOpen) return null;

  // Payment options - UPI, Cards, Net Banking, COD
  const paymentOptions = [
    {
      id: 'upi',
      title: 'UPI',
      subtitle: 'Pay using any UPI app',
      icon: '📱',
      iconBg: 'bg-purple-100',
      badgeText: 'Instant',
      badgeColor: 'text-green-600'
    },
    {
      id: 'card',
      title: 'Credit/Debit Card',
      subtitle: 'Pay with Visa, Mastercard, RuPay',
      icon: '💳',
      iconBg: 'bg-blue-100',
      badgeText: 'Secure',
      badgeColor: 'text-blue-600'
    },
    {
      id: 'netbanking',
      title: 'Net Banking',
      subtitle: 'Pay using your bank account',
      icon: '🏦',
      iconBg: 'bg-indigo-100',
      badgeText: 'Trusted',
      badgeColor: 'text-indigo-600'
    },
    {
      id: 'cod',
      title: 'Cash on Delivery',
      subtitle: 'Pay when your order arrives',
      icon: '💰',
      iconBg: 'bg-orange-100',
      badgeText: 'Convenient',
      badgeColor: 'text-orange-600'
    }
  ];

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    if (methodId === 'cod') {
      // Show confirmation for COD
      setTimeout(() => setShowCodConfirmation(true), 300);
    } else {
      // For other payment methods, proceed normally
      setTimeout(() => {
        onSelectMethod(methodId);
      }, 300);
    }
  };

  const handleCodConfirmation = () => {
    setShowCodConfirmation(false);
    onSelectMethod('cod');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full mx-4 relative">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-orange-500 p-4 text-white rounded-t-lg">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold">Payment Options</h2>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Total amount */}
        <div className="px-4 py-3 bg-gray-50 border-b">
          <div className="text-2xl font-bold text-gray-800">₹{total}</div>
        </div>

        {/* Payment method selection */}
        <div className="p-4">
          <h3 className="text-lg font-semibold mb-4 text-gray-800">Choose Payment Method</h3>
          
          <div className="space-y-3">
            {paymentOptions.map((option) => (
              <div
                key={option.id}
                onClick={() => handleMethodSelect(option.id)}
                className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedMethod === option.id 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 ${option.iconBg} rounded-lg flex items-center justify-center`}>
                    <span className="text-lg">{option.icon}</span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">{option.title}</div>
                    <div className="text-sm text-gray-600">{option.subtitle}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`text-sm font-medium ${option.badgeColor}`}>
                    {option.badgeText}
                  </span>
                  {selectedMethod === option.id && (
                    <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* COD Confirmation Modal */}
        {showCodConfirmation && (
          <div className="absolute inset-0 bg-white rounded-lg z-10">
            {/* Header */}
            <div className="bg-gradient-to-r from-orange-500 to-red-500 p-4 text-white rounded-t-lg">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold">Confirm Your Order</h2>
                <button
                  onClick={() => setShowCodConfirmation(false)}
                  className="text-white hover:text-gray-200"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-4">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">💰</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Cash on Delivery</h3>
                <p className="text-gray-600">Pay when your furniture is delivered</p>
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700">Order Total</span>
                  <span className="text-xl font-bold text-gray-800">₹{total}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-gray-600">
                  <span>COD Convenience Fee</span>
                  <span>₹99</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between items-center font-semibold">
                  <span>Total Amount</span>
                  <span className="text-lg">₹{total + 99}</span>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Please keep exact change ready. Inspect your furniture before making payment.
                </p>
              </div>

              <div className="flex space-x-3">
                <Button
                  onClick={() => setShowCodConfirmation(false)}
                  variant="outline" 
                  className="flex-1"
                >
                  Back
                </Button>
                <Button
                  onClick={handleCodConfirmation}
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-white"
                  data-testid="button-confirm-cod"
                >
                  Confirm Order
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="px-4 py-3 bg-gray-50 rounded-b-lg text-center">
          <p className="text-xs text-gray-500">🔒 Secure payment powered by Razorpay</p>
        </div>
      </div>
    </div>
  );
}