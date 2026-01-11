import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Navbar } from '../components/Navbar';
import { ProductCard } from '../components/ProductCard';
import { Button } from '../components/ui/button';
import { ArrowRight, Zap, Shield, Truck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function Home() {
  const [products, setProducts] = useState([]);
  const [cartCount, setCartCount] = useState(0);
  const { token } = useAuth();

  useEffect(() => {
    fetchProducts();
    if (token) fetchCartCount();
  }, [token]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/products`);
      setProducts(response.data.slice(0, 8));
    } catch (error) {
      console.error('Failed to fetch products:', error);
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

  const handleAddToCart = async (product) => {
    if (!token) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      await axios.post(
        `${API}/cart`,
        { product_id: product.id, quantity: 1 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Added to cart!');
      fetchCartCount();
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar cartCount={cartCount} />

      {/* Hero Section */}
      <section data-testid="hero-section" className="pt-32 pb-24 px-6 md:px-12 lg:px-24" style={{
        background: 'radial-gradient(circle at 50% 0%, #1a1a1a 0%, #050505 100%)'
      }}>
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 data-testid="hero-title" className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 leading-tight">
              Premium <span className="text-blue-500">Vaping</span>
              <br />Experience
            </h1>
            <p data-testid="hero-description" className="text-lg text-gray-400 mb-8 leading-relaxed">
              Discover the finest selection of vape devices, pods, and e-liquids.
              Quality guaranteed, delivered to your door.
            </p>
            <div className="flex gap-4">
              <Link to="/products" data-testid="shop-now-button">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8 py-6 text-lg flex items-center gap-2 glow">
                  Shop Now
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            <img
              src="https://images.unsplash.com/photo-1545095088-26a59e3f2717?fm=jpg&q=80&w=800"
              alt="Premium Vape Device"
              className="rounded-3xl shadow-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050505] to-transparent rounded-3xl"></div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section data-testid="features-section" className="py-24 px-6 md:px-12 lg:px-24 bg-[#0A0A0A]">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass p-8 rounded-xl text-center"
          >
            <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Fast Delivery</h3>
            <p className="text-gray-400">Get your orders delivered within 2-3 business days</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass p-8 rounded-xl text-center"
          >
            <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Quality Assured</h3>
            <p className="text-gray-400">All products are authentic and verified</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="glass p-8 rounded-xl text-center"
          >
            <div className="w-16 h-16 bg-blue-600/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="w-8 h-8 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold mb-2">Free Shipping</h3>
            <p className="text-gray-400">On orders over $50</p>
          </motion.div>
        </div>
      </section>

      {/* Featured Products */}
      <section data-testid="featured-products-section" className="py-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-3xl md:text-5xl font-bold mb-2">Featured Products</h2>
              <p className="text-gray-400">Handpicked collection of premium vapes</p>
            </div>
            <Link to="/products" data-testid="view-all-products-link">
              <Button variant="ghost" className="flex items-center gap-2">
                View All
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer data-testid="footer" className="bg-[#0A0A0A] border-t border-white/5 py-12 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-gray-500 mb-4">&copy; 2025 VapeStore. All rights reserved.</p>
          <p className="text-xs text-gray-600">Warning: This product contains nicotine. Nicotine is an addictive chemical. For adults 18+ only.</p>
        </div>
      </footer>
    </div>
  );
}
