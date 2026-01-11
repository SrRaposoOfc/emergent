import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Navbar } from '../../components/Navbar';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Package, Clock, CheckCircle, Truck, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const statusIcons = {
  pending: <Clock className="w-5 h-5 text-yellow-500" />,
  paid: <CheckCircle className="w-5 h-5 text-green-500" />,
  processing: <Package className="w-5 h-5 text-blue-500" />,
  shipped: <Truck className="w-5 h-5 text-blue-500" />,
  delivered: <CheckCircle className="w-5 h-5 text-green-500" />,
  cancelled: <XCircle className="w-5 h-5 text-red-500" />
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [trackingCode, setTrackingCode] = useState('');
  const { token, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token || !isAdmin) {
      navigate('/');
      return;
    }
    fetchOrders();
  }, [token, isAdmin, navigate]);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      toast.error('Failed to load orders');
    }
  };

  const handleOpenDialog = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setTrackingCode(order.tracking_code || '');
    setIsDialogOpen(true);
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;

    try {
      await axios.put(
        `${API}/admin/orders/${selectedOrder.id}/status`,
        null,
        {
          params: { status: newStatus, tracking_code: trackingCode || undefined },
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      toast.success('Order updated successfully');
      setIsDialogOpen(false);
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update order');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar cartCount={0} />

      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <h1 data-testid="admin-orders-title" className="text-4xl md:text-6xl font-bold mb-2">Manage Orders</h1>
            <p className="text-gray-400">Track and update order status</p>
          </motion.div>

          {/* Orders List */}
          <div className="space-y-6">
            {orders.length === 0 ? (
              <div data-testid="no-orders-message" className="glass p-12 rounded-xl text-center">
                <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No orders yet</p>
              </div>
            ) : (
              orders.map((order) => (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  data-testid={`admin-order-${order.id}`}
                  className="glass p-6 rounded-xl"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p data-testid={`order-id-${order.id}`} className="mono text-sm text-gray-500">Order #{order.id.slice(0, 8)}</p>
                      <p data-testid={`order-date-${order.id}`} className="text-sm text-gray-400">
                        {new Date(order.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        {statusIcons[order.status]}
                        <span data-testid={`order-status-${order.id}`} className="text-sm font-semibold uppercase">
                          {order.status}
                        </span>
                      </div>
                      <Dialog open={isDialogOpen && selectedOrder?.id === order.id} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                          <Button onClick={() => handleOpenDialog(order)} data-testid={`update-order-${order.id}`} variant="outline" size="sm" className="rounded-full">
                            Update Status
                          </Button>
                        </DialogTrigger>
                        <DialogContent data-testid="order-update-dialog" className="bg-[#0A0A0A] border-white/10 text-white">
                          <DialogHeader>
                            <DialogTitle>Update Order Status</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 mt-4">
                            <div>
                              <label className="text-sm text-gray-400 mb-2 block">Status</label>
                              <Select value={newStatus} onValueChange={setNewStatus}>
                                <SelectTrigger data-testid="status-select" className="bg-[#050505] border-white/10 text-white">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="paid">Paid</SelectItem>
                                  <SelectItem value="processing">Processing</SelectItem>
                                  <SelectItem value="shipped">Shipped</SelectItem>
                                  <SelectItem value="delivered">Delivered</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <label className="text-sm text-gray-400 mb-2 block">Tracking Code (optional)</label>
                              <Input
                                data-testid="tracking-code-input"
                                value={trackingCode}
                                onChange={(e) => setTrackingCode(e.target.value)}
                                placeholder="Enter tracking code"
                                className="bg-[#050505] border-white/10 text-white"
                              />
                            </div>

                            <div className="flex gap-3 pt-4">
                              <Button onClick={handleUpdateOrder} data-testid="confirm-update-button" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-full">
                                Update Order
                              </Button>
                              <Button onClick={() => setIsDialogOpen(false)} data-testid="cancel-update-button" variant="outline" className="flex-1 rounded-full">
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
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
                      <p className="text-sm text-gray-400">User ID: {order.user_id.slice(0, 8)}</p>
                      {order.tracking_code && (
                        <p data-testid={`tracking-display-${order.id}`} className="text-sm text-gray-400">
                          Tracking: <span className="mono text-blue-400">{order.tracking_code}</span>
                        </p>
                      )}
                    </div>
                    <p data-testid={`order-total-${order.id}`} className="mono text-2xl font-bold text-blue-400">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
