import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Navbar } from '../../components/Navbar';
import { Button } from '../../components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, Package, Users, ShoppingBag, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const { token, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token || !isAdmin) {
      navigate('/');
      return;
    }
    fetchDashboardStats();
    fetchCartCount();
  }, [token, isAdmin, navigate]);

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get(`${API}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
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

  if (!stats) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  const revenueData = stats.recent_orders.slice(0, 7).map((order, idx) => ({
    name: `Order ${idx + 1}`,
    revenue: order.total
  }));

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar cartCount={cartCount} />

      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-12"
          >
            <div>
              <h1 data-testid="admin-dashboard-title" className="text-4xl md:text-6xl font-bold mb-2">Admin Dashboard</h1>
              <p className="text-gray-400">Manage your store and track performance</p>
            </div>
            <div className="flex gap-4">
              <Button onClick={() => navigate('/admin/products')} data-testid="manage-products-button" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6">
                Manage Products
              </Button>
              <Button onClick={() => navigate('/admin/orders')} data-testid="manage-orders-button" variant="outline" className="rounded-full px-6">
                Manage Orders
              </Button>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              data-testid="revenue-stat"
              className="glass p-6 rounded-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-400" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-sm text-gray-400 mb-1">Total Revenue</p>
              <p data-testid="total-revenue" className="mono text-3xl font-bold text-blue-400">${stats.total_revenue.toFixed(2)}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              data-testid="orders-stat"
              className="glass p-6 rounded-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-600/20 rounded-full flex items-center justify-center">
                  <ShoppingBag className="w-6 h-6 text-green-400" />
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-1">Total Orders</p>
              <p data-testid="total-orders" className="mono text-3xl font-bold">{stats.total_orders}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              data-testid="products-stat"
              className="glass p-6 rounded-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-600/20 rounded-full flex items-center justify-center">
                  <Package className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-1">Total Products</p>
              <p data-testid="total-products" className="mono text-3xl font-bold">{stats.total_products}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              data-testid="customers-stat"
              className="glass p-6 rounded-xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-cyan-600/20 rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-cyan-400" />
                </div>
              </div>
              <p className="text-sm text-gray-400 mb-1">Total Customers</p>
              <p data-testid="total-customers" className="mono text-3xl font-bold">{stats.total_customers}</p>
            </motion.div>
          </div>

          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            data-testid="revenue-chart"
            className="glass p-8 rounded-xl mb-12"
          >
            <h2 className="text-2xl font-bold mb-6">Recent Revenue</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272A" />
                <XAxis dataKey="name" stroke="#A1A1AA" />
                <YAxis stroke="#A1A1AA" />
                <Tooltip
                  contentStyle={{ background: '#121212', border: '1px solid #27272A', borderRadius: '8px' }}
                  labelStyle={{ color: '#FFFFFF' }}
                />
                <Bar dataKey="revenue" fill="#007AFF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Recent Orders */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <h2 data-testid="recent-orders-title" className="text-2xl font-bold mb-6">Recent Orders</h2>
            <div className="space-y-4">
              {stats.recent_orders.slice(0, 5).map((order) => (
                <div key={order.id} data-testid={`recent-order-${order.id}`} className="glass p-6 rounded-xl flex items-center justify-between">
                  <div>
                    <p data-testid={`order-id-${order.id}`} className="mono text-sm text-gray-500">#{order.id.slice(0, 8)}</p>
                    <p data-testid={`order-items-count-${order.id}`} className="text-gray-400">{order.items.length} items</p>
                  </div>
                  <div className="text-right">
                    <p data-testid={`order-total-${order.id}`} className="mono text-xl font-bold text-blue-400">${order.total.toFixed(2)}</p>
                    <p data-testid={`order-status-${order.id}`} className="text-sm text-gray-400 uppercase">{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
