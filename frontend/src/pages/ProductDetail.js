import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { ShoppingCart, Star, ChevronLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [cartCount, setCartCount] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const { token, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    if (token) fetchCartCount();
  }, [id, token]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`${API}/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      console.error('Failed to fetch product:', error);
      toast.error('Product not found');
      navigate('/products');
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await axios.get(`${API}/reviews/${id}`);
      setReviews(response.data);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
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

  const handleAddToCart = async () => {
    if (!token) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }

    try {
      await axios.post(
        `${API}/cart`,
        { product_id: id, quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`Added ${quantity} item(s) to cart!`);
      fetchCartCount();
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error('Please login to leave a review');
      navigate('/login');
      return;
    }

    try {
      await axios.post(
        `${API}/reviews`,
        { product_id: id, rating, comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Review submitted!');
      setComment('');
      setRating(5);
      fetchReviews();
      fetchProduct();
    } catch (error) {
      toast.error('Failed to submit review');
    }
  };

  if (!product) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      <Navbar cartCount={cartCount} />

      <div className="pt-32 pb-24 px-6 md:px-12 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <Button
            data-testid="back-button"
            onClick={() => navigate(-1)}
            variant="ghost"
            className="mb-8 flex items-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Images */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div data-testid="main-product-image" className="aspect-square rounded-2xl overflow-hidden mb-4">
                <img
                  src={product.images[selectedImage]}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    data-testid={`thumbnail-${idx}`}
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                      selectedImage === idx ? 'border-blue-500' : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Details */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <p data-testid="product-category" className="text-sm text-blue-400 uppercase tracking-wide mb-2">
                {product.category}
              </p>
              <h1 data-testid="product-title" className="text-4xl md:text-5xl font-bold mb-4">
                {product.name}
              </h1>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span data-testid="product-rating" className="font-bold">{product.rating}</span>
                </div>
                <span data-testid="reviews-count" className="text-gray-400">({product.reviews_count} reviews)</span>
              </div>

              <p data-testid="product-price" className="mono text-4xl font-bold text-blue-400 mb-6">
                ${product.price.toFixed(2)}
              </p>

              <p data-testid="product-description" className="text-gray-400 leading-relaxed mb-8">
                {product.description}
              </p>

              <div className="glass p-6 rounded-xl mb-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-gray-400">Quantity:</span>
                  <div className="flex items-center gap-3">
                    <Button
                      data-testid="decrease-quantity"
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      variant="outline"
                      size="sm"
                    >
                      -
                    </Button>
                    <span data-testid="quantity-display" className="mono text-xl font-bold w-12 text-center">
                      {quantity}
                    </span>
                    <Button
                      data-testid="increase-quantity"
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      variant="outline"
                      size="sm"
                    >
                      +
                    </Button>
                  </div>
                </div>
                <p data-testid="stock-info" className="text-sm text-gray-500">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </p>
              </div>

              <Button
                data-testid="add-to-cart-button"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-6 text-lg flex items-center justify-center gap-2 glow"
              >
                <ShoppingCart className="w-5 h-5" />
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </Button>
            </motion.div>
          </div>

          {/* Reviews Section */}
          <div className="mt-24">
            <h2 data-testid="reviews-section-title" className="text-3xl font-bold mb-8">Customer Reviews</h2>

            {/* Review Form */}
            {user && (
              <form onSubmit={handleSubmitReview} data-testid="review-form" className="glass p-6 rounded-xl mb-12">
                <h3 className="text-xl font-semibold mb-4">Write a Review</h3>
                <div className="mb-4">
                  <label className="text-gray-400 mb-2 block">Rating</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        data-testid={`rating-star-${num}`}
                        onClick={() => setRating(num)}
                        className="transition-colors"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            num <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea
                  data-testid="review-comment"
                  placeholder="Share your experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                  className="bg-[#0A0A0A] border-white/10 text-white mb-4"
                  rows={4}
                />
                <Button data-testid="submit-review-button" type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6">
                  Submit Review
                </Button>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-6">
              {reviews.length === 0 ? (
                <p data-testid="no-reviews-message" className="text-gray-400 text-center py-12">No reviews yet. Be the first to review!</p>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} data-testid={`review-${review.id}`} className="glass p-6 rounded-xl">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold">{review.user_name}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(review.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-300">{review.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
