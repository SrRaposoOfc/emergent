import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Package, User, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const statusIcons = {
  pending: <Clock className="w-5 h-5 text-yellow-500" />,
  paid: <CheckCircle className="w-5 h-5 text-green-500" />,
  processing: <Package className="w-5 h-5 text-blue-500" />,
  shipped: <Truck className="w-5 h-5 text-blue-500" />,
  delivered: <CheckCircle className="w-5 h-5 text-green-500" />,
  cancelled: <XCircle className="w-5 h-5 text-red-500" />
};

export default function Profile() {
  const [orders, setOrders] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const { user, token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchOrders();
    fetchCartCount();
  }, [token, navigate]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    }
  };

  const fetchCartCount = async () => {
    try {
      const response = await axios.get(`${API}/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCartCount(response.data.length);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  if (!token || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar cartCount={cartCount} />

      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          {/* User Info */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass p-8 rounded-xl mb-12"
          >
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-white" />
              </div>
              <div>
                <h1 data-testid="user-name" className="text-3xl font-bold mb-1">{user.name}</h1>
                <p data-testid="user-email" className="text-gray-400">{user.email}</p>
                <p data-testid="user-role" className="text-sm text-blue-400 mt-1 uppercase">{user.role}</p>
              </div>
            </div>
          </motion.div>

          {/* Orders */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 data-testid="orders-title" className="text-3xl font-bold mb-8">My Orders</h2>

            {orders.length === 0 ? (
              <div data-testid="no-orders-message" className="glass p-12 rounded-xl text-center">
                <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg mb-6">No orders yet</p>
                <Button onClick={() => navigate('/products')} data-testid="start-shopping-button" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8">
                  Start Shopping
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    data-testid={`order-${order.id}`}
                    className="glass p-6 rounded-xl"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p data-testid={`order-id-${order.id}`} className="mono text-sm text-gray-500">Order #{order.id.slice(0, 8)}</p>
                        <p data-testid={`order-date-${order.id}`} className="text-sm text-gray-400">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {statusIcons[order.status]}
                        <span data-testid={`order-status-${order.id}`} className="text-sm font-semibold uppercase">
                          {order.status}
                        </span>
                      </div>
                    </div>

                    <div className="border-t border-white/10 pt-4 mb-4">
                      <p className="text-sm text-gray-400 mb-2">Items:</p>
                      <div className="space-y-2">
                        {order.items.map((item, idx) => (
                          <div key={idx} data-testid={`order-item-${order.id}-${idx}`} className="flex justify-between">
                            <span>{item.product_name} x {item.quantity}</span>
                            <span className="mono">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-4">
                      <div>
                        {order.tracking_code && (
                          <p data-testid={`tracking-code-${order.id}`} className="text-sm text-gray-400">
                            Tracking: <span className="mono text-blue-400">{order.tracking_code}</span>
                          </p>
                        )}
                      </div>
                      <p data-testid={`order-total-${order.id}`} className="mono text-xl font-bold text-blue-400">
                        ${order.total.toFixed(2)}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
