import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Button } from '../components/ui/button';
import { CheckCircle, Package, Loader } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('checking');
  const [paymentInfo, setPaymentInfo] = useState(null);
  const { token } = useAuth();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');

  useEffect(() => {
    if (!token || !sessionId) {
      navigate('/');
      return;
    }
    pollPaymentStatus();
  }, [token, sessionId, navigate]);

  const pollPaymentStatus = async (attempts = 0) => {
    const maxAttempts = 5;
    const pollInterval = 2000;

    if (attempts >= maxAttempts) {
      setStatus('timeout');
      return;
    }

    try {
      const response = await axios.get(`${API}/payments/status/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setPaymentInfo(response.data);

      if (response.data.payment_status === 'paid') {
        setStatus('success');
        return;
      } else if (response.data.status === 'expired') {
        setStatus('expired');
        return;
      }

      setTimeout(() => pollPaymentStatus(attempts + 1), pollInterval);
    } catch (error) {
      console.error('Error checking payment status:', error);
      setStatus('error');
    }
  };

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          data-testid="payment-checking"
          className="glass p-12 rounded-2xl text-center max-w-md"
        >
          <Loader className="w-16 h-16 text-blue-500 animate-spin mx-auto mb-6" />
          <h1 className="text-2xl font-bold mb-2">Verifying Payment</h1>
          <p className="text-gray-400">Please wait while we confirm your payment...</p>
        </motion.div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          data-testid="payment-success"
          className="glass p-12 rounded-2xl text-center max-w-md"
        >
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
          <h1 data-testid="success-title" className="text-3xl font-bold mb-2">Payment Successful!</h1>
          <p className="text-gray-400 mb-6">Thank you for your purchase. Your order is being processed.</p>
          {paymentInfo && (
            <div className="glass p-4 rounded-lg mb-6">
              <p className="text-sm text-gray-400 mb-1">Amount Paid</p>
              <p data-testid="payment-amount" className="mono text-2xl font-bold text-green-400">
                ${(paymentInfo.amount_total / 100).toFixed(2)}
              </p>
            </div>
          )}
          <div className="space-y-3">
            <Button
              data-testid="view-orders-button"
              onClick={() => navigate('/profile')}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-6 text-lg glow"
            >
              <Package className="w-5 h-5 mr-2" />
              View My Orders
            </Button>
            <Button
              data-testid="continue-shopping-button"
              onClick={() => navigate('/products')}
              variant="outline"
              className="w-full rounded-full py-6 text-lg"
            >
              Continue Shopping
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        data-testid="payment-error"
        className="glass p-12 rounded-2xl text-center max-w-md"
      >
        <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-red-500" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Payment Issue</h1>
        <p className="text-gray-400 mb-6">
          {status === 'timeout'
            ? 'Payment verification timed out. Please check your email for confirmation.'
            : status === 'expired'
            ? 'Payment session expired. Please try again.'
            : 'An error occurred while processing your payment.'}
        </p>
        <div className="space-y-3">
          <Button
            data-testid="back-cart-button"
            onClick={() => navigate('/cart')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-6 text-lg"
          >
            Back to Cart
          </Button>
          <Button
            data-testid="contact-support-button"
            onClick={() => navigate('/profile')}
            variant="outline"
            className="w-full rounded-full py-6 text-lg"
          >
            Contact Support
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
