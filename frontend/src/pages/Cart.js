import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Trash2, Plus, Minus, Tag } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchCart();
  }, [token, navigate]);

  const fetchCart = async () => {
    try {
      const response = await axios.get(`${API}/cart`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCartItems(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
      toast.error('Failed to load cart');
    }
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      await axios.put(
        `${API}/cart/${cartItemId}?quantity=${newQuantity}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchCart();
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  const removeItem = async (cartItemId) => {
    try {
      await axios.delete(`${API}/cart/${cartItemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Item removed from cart');
      fetchCart();
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const validateCoupon = async () => {
    if (!couponCode) return;
    try {
      const response = await axios.post(`${API}/coupons/validate`, { code: couponCode });
      setDiscount(response.data.discount_percent);
      toast.success(`Coupon applied! ${response.data.discount_percent}% off`);
    } catch (error) {
      toast.error('Invalid or expired coupon');
      setDiscount(0);
    }
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => {
      return sum + (item.product.price * item.cart_item.quantity);
    }, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const discountAmount = (subtotal * discount) / 100;
    return subtotal - discountAmount;
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    setLoading(true);
    try {
      // Create order
      const orderItems = cartItems.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        price: item.product.price,
        quantity: item.cart_item.quantity
      }));

      const orderResponse = await axios.post(
        `${API}/orders`,
        {
          items: orderItems,
          total: calculateTotal(),
          coupon_code: discount > 0 ? couponCode : null
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Create checkout session
      const originUrl = window.location.origin;
      const checkoutResponse = await axios.post(
        `${API}/payments/checkout`,
        null,
        {
          params: {
            origin_url: originUrl,
            order_id: orderResponse.data.id
          },
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      // Redirect to Stripe
      window.location.href = checkoutResponse.data.url;
    } catch (error) {
      console.error('Checkout failed:', error);
      toast.error('Checkout failed. Please try again.');
      setLoading(false);
    }
  };

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar cartCount={cartItems.length} />

      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            data-testid="cart-title"
            className="text-4xl md:text-6xl font-bold mb-12"
          >
            Shopping Cart
          </motion.h1>

          {cartItems.length === 0 ? (
            <div data-testid="empty-cart-message" className="text-center py-24">
              <p className="text-gray-400 text-lg mb-6">Your cart is empty</p>
              <Button onClick={() => navigate('/products')} data-testid="continue-shopping-button" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8">
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-12">
              {/* Cart Items */}
              <div className="lg:col-span-2 space-y-6">
                {cartItems.map((item) => (
                  <motion.div
                    key={item.cart_item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    data-testid={`cart-item-${item.cart_item.id}`}
                    className="glass p-6 rounded-xl flex gap-6"
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-32 h-32 object-cover rounded-lg"
                    />

                    <div className="flex-1">
                      <h3 data-testid={`cart-item-name-${item.cart_item.id}`} className="text-xl font-semibold mb-2">
                        {item.product.name}
                      </h3>
                      <p data-testid={`cart-item-category-${item.cart_item.id}`} className="text-sm text-gray-500 uppercase mb-4">
                        {item.product.category}
                      </p>

                      <div className="flex items-center justify-between">
                        <p data-testid={`cart-item-price-${item.cart_item.id}`} className="mono text-xl font-bold text-blue-400">
                          ${item.product.price.toFixed(2)}
                        </p>

                        <div className="flex items-center gap-3">
                          <Button
                            data-testid={`decrease-quantity-${item.cart_item.id}`}
                            onClick={() => updateQuantity(item.cart_item.id, item.cart_item.quantity - 1)}
                            variant="outline"
                            size="sm"
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span data-testid={`quantity-${item.cart_item.id}`} className="mono text-lg font-bold w-12 text-center">
                            {item.cart_item.quantity}
                          </span>
                          <Button
                            data-testid={`increase-quantity-${item.cart_item.id}`}
                            onClick={() => updateQuantity(item.cart_item.id, item.cart_item.quantity + 1)}
                            variant="outline"
                            size="sm"
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                          <Button
                            data-testid={`remove-item-${item.cart_item.id}`}
                            onClick={() => removeItem(item.cart_item.id)}
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Order Summary */}
              <div>
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  data-testid="order-summary"
                  className="glass p-8 rounded-xl sticky top-32"
                >
                  <h2 className="text-2xl font-bold mb-6">Order Summary</h2>

                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Subtotal</span>
                      <span data-testid="subtotal" className="mono font-bold">${calculateSubtotal().toFixed(2)}</span>
                    </div>

                    {discount > 0 && (
                      <div className="flex justify-between text-green-400">
                        <span>Discount ({discount}%)</span>
                        <span data-testid="discount-amount" className="mono font-bold">
                          -${((calculateSubtotal() * discount) / 100).toFixed(2)}
                        </span>
                      </div>
                    )}

                    <div className="border-t border-white/10 pt-4">
                      <div className="flex justify-between text-xl font-bold">
                        <span>Total</span>
                        <span data-testid="total" className="mono text-blue-400">${calculateTotal().toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Coupon */}
                  <div data-testid="coupon-section" className="mb-6">
                    <label className="text-sm text-gray-400 mb-2 block">Have a coupon?</label>
                    <div className="flex gap-2">
                      <Input
                        data-testid="coupon-input"
                        placeholder="Enter code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="bg-[#0A0A0A] border-white/10 text-white"
                      />
                      <Button onClick={validateCoupon} data-testid="apply-coupon-button" variant="outline">
                        <Tag className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <Button
                    data-testid="checkout-button"
                    onClick={handleCheckout}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-6 text-lg glow"
                  >
                    {loading ? 'Processing...' : 'Proceed to Checkout'}
                  </Button>
                </motion.div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
