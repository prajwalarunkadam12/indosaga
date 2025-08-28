import React from 'react';
import { X, Download, Printer, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderData: any;
}

export default function ReceiptModal({ isOpen, onClose, orderData }: ReceiptModalProps) {
  if (!isOpen || !orderData) return null;

  const handleDownloadReceipt = () => {
    const receiptContent = generateReceiptContent();
    const blob = new Blob([receiptContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${orderData.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintReceipt = () => {
    const receiptContent = generateReceiptContent();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(receiptContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const generateReceiptContent = () => {
    const currentDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - Order #${orderData.id}</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; border-bottom: 2px solid #8B4513; padding-bottom: 20px; margin-bottom: 30px; }
          .company-name { font-size: 28px; font-weight: bold; color: #8B4513; margin-bottom: 5px; }
          .company-tagline { color: #666; font-size: 14px; }
          .receipt-title { font-size: 24px; color: #8B4513; margin: 20px 0; }
          .order-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .info-section { flex: 1; }
          .info-label { font-weight: bold; color: #8B4513; }
          .info-value { color: #333; margin-bottom: 10px; }
          .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
          .items-table th, .items-table td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          .items-table th { background-color: #f5f5f5; font-weight: bold; color: #8B4513; }
          .total-section { text-align: right; margin-top: 20px; }
          .total-line { margin-bottom: 10px; }
          .grand-total { font-size: 18px; font-weight: bold; color: #8B4513; border-top: 2px solid #8B4513; padding-top: 10px; }
          .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; }
          .success-badge { background-color: #d4edda; color: #155724; padding: 10px; border-radius: 5px; text-align: center; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="company-name">IndoSaga Furniture</div>
          <div class="company-tagline">Premium Teak Furniture Collection</div>
        </div>
        
        <div class="success-badge">
          ✅ Payment Successful - Order Confirmed
        </div>
        
        <h2 class="receipt-title">PAYMENT RECEIPT</h2>
        
        <div class="order-info">
          <div class="info-section">
            <div class="info-label">Order Details:</div>
            <div class="info-value">Order ID: ${orderData.id}</div>
            <div class="info-value">Tracking ID: ${orderData.trackingId || 'N/A'}</div>
            <div class="info-value">Date: ${currentDate}</div>
            <div class="info-value">Payment Method: ${orderData.paymentMethod?.toUpperCase() || 'N/A'}</div>
            <div class="info-value">Payment Status: ${orderData.paymentStatus || 'N/A'}</div>
          </div>
          
          <div class="info-section">
            <div class="info-label">Customer Details:</div>
            <div class="info-value">${orderData.customerName}</div>
            <div class="info-value">${orderData.customerPhone}</div>
            ${orderData.customerEmail ? `<div class="info-value">${orderData.customerEmail}</div>` : ''}
            <div class="info-value">${orderData.shippingAddress}</div>
            <div class="info-value">PIN: ${orderData.pincode}</div>
          </div>
        </div>
        
        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${orderData.orderItems?.map((item: any) => `
              <tr>
                <td>${item.product?.name || 'Product'}</td>
                <td>${item.quantity}</td>
                <td>₹${parseFloat(item.price).toLocaleString('en-IN')}</td>
                <td>₹${(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}</td>
              </tr>
            `).join('') || '<tr><td colspan="4">No items found</td></tr>'}
          </tbody>
        </table>
        
        <div class="total-section">
          <div class="total-line">Subtotal: ₹${parseFloat(orderData.total).toLocaleString('en-IN')}</div>
          ${orderData.paymentMethod === 'cod' ? '<div class="total-line">COD Fee: ₹99</div>' : ''}
          <div class="grand-total">Grand Total: ₹${orderData.paymentMethod === 'cod' ? (parseFloat(orderData.total) + 99).toLocaleString('en-IN') : parseFloat(orderData.total).toLocaleString('en-IN')}</div>
        </div>
        
        <div class="footer">
          <p><strong>Thank you for choosing IndoSaga Furniture!</strong></p>
          <p>Your order will be delivered within 7-10 business days.</p>
          <p>For any queries, contact us at support@indosaga.com or +91 9876543210</p>
          <p style="margin-top: 20px; font-size: 12px;">This is a computer-generated receipt.</p>
        </div>
      </body>
      </html>
    `;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-darkBrown">Payment Receipt</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          {/* Success Message */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6 text-center">
            <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <h3 className="text-lg font-semibold text-green-800">Payment Successful!</h3>
            <p className="text-green-600">Your order has been confirmed and is being processed.</p>
          </div>

          {/* Receipt Content */}
          <div className="border rounded-lg p-6 bg-gray-50">
            {/* Company Header */}
            <div className="text-center border-b border-gray-300 pb-4 mb-6">
              <h1 className="text-3xl font-bold text-darkBrown">IndoSaga Furniture</h1>
              <p className="text-gray-600">Premium Teak Furniture Collection</p>
            </div>

            {/* Order Info */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <div>
                <h4 className="font-semibold text-darkBrown mb-3">Order Details</h4>
                <div className="space-y-2 text-sm">
                  <div>Order ID: <span className="font-medium">{orderData.id}</span></div>
                  {orderData.trackingId && (
                    <div>Tracking ID: <span className="font-medium">{orderData.trackingId}</span></div>
                  )}
                  <div>Date: <span className="font-medium">{new Date().toLocaleDateString('en-IN')}</span></div>
                  <div>Payment Method: <span className="font-medium">{orderData.paymentMethod?.toUpperCase()}</span></div>
                  <div>Payment Status: <span className="font-medium">{orderData.paymentStatus}</span></div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-darkBrown mb-3">Customer Details</h4>
                <div className="space-y-2 text-sm">
                  <div>{orderData.customerName}</div>
                  <div>{orderData.customerPhone}</div>
                  {orderData.customerEmail && <div>{orderData.customerEmail}</div>}
                  <div>{orderData.shippingAddress}</div>
                  <div>PIN: {orderData.pincode}</div>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div className="mb-6">
              <h4 className="font-semibold text-darkBrown mb-3">Order Items</h4>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="text-left p-3 font-semibold">Item</th>
                      <th className="text-left p-3 font-semibold">Qty</th>
                      <th className="text-left p-3 font-semibold">Price</th>
                      <th className="text-left p-3 font-semibold">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orderData.orderItems?.map((item: any, index: number) => (
                      <tr key={index} className="border-t">
                        <td className="p-3">{item.product?.name || 'Product'}</td>
                        <td className="p-3">{item.quantity}</td>
                        <td className="p-3">₹{parseFloat(item.price).toLocaleString('en-IN')}</td>
                        <td className="p-3">₹{(parseFloat(item.price) * item.quantity).toLocaleString('en-IN')}</td>
                      </tr>
                    )) || (
                      <tr>
                        <td colSpan={4} className="p-3 text-center text-gray-500">No items found</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total */}
            <div className="text-right">
              <div className="text-lg">
                Subtotal: <span className="font-semibold">₹{parseFloat(orderData.total).toLocaleString('en-IN')}</span>
              </div>
              {orderData.paymentMethod === 'cod' && (
                <div className="text-lg">
                  COD Fee: <span className="font-semibold">₹99</span>
                </div>
              )}
              <div className="text-xl font-bold text-darkBrown border-t border-gray-300 pt-2 mt-2">
                Grand Total: ₹{orderData.paymentMethod === 'cod' 
                  ? (parseFloat(orderData.total) + 99).toLocaleString('en-IN')
                  : parseFloat(orderData.total).toLocaleString('en-IN')
                }
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center p-6 border-t bg-gray-50">
          <p className="text-sm text-gray-600">
            Receipt generated on {new Date().toLocaleDateString('en-IN')}
          </p>
          <div className="flex space-x-3">
            <Button
              onClick={handlePrintReceipt}
              variant="outline"
              className="border-primary text-primary hover:bg-primary hover:text-white"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <Button
              onClick={handleDownloadReceipt}
              className="bg-primary text-white hover:bg-primary/90"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}