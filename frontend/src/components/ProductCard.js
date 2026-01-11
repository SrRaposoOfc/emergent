import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShoppingCart, Star } from 'lucide-react';
import { Button } from './ui/button';

export const ProductCard = ({ product, onAddToCart }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      data-testid={`product-card-${product.id}`}
      className="group relative bg-[#121212] border border-white/5 hover:border-blue-500/30 transition-all duration-300 overflow-hidden rounded-2xl card-hover"
    >
      <Link to={`/products/${product.id}`} data-testid={`product-link-${product.id}`}>
        <div className="aspect-square overflow-hidden">
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
        </div>
      </Link>

      <div className="p-6">
        <div className="flex items-center gap-1 mb-2">
          {product.rating > 0 && (
            <>
              <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm text-gray-400">{product.rating} ({product.reviews_count})</span>
            </>
          )}
        </div>

        <Link to={`/products/${product.id}`}>
          <h3 data-testid={`product-name-${product.id}`} className="text-xl font-semibold mb-2 hover:text-blue-400 transition-colors">
            {product.name}
          </h3>
        </Link>

        <p data-testid={`product-category-${product.id}`} className="text-sm text-gray-500 mb-3 uppercase tracking-wide">
          {product.category}
        </p>

        <div className="flex items-center justify-between">
          <span data-testid={`product-price-${product.id}`} className="mono text-2xl font-bold text-blue-400">
            ${product.price.toFixed(2)}
          </span>

          <Button
            data-testid={`add-to-cart-button-${product.id}`}
            onClick={(e) => {
              e.preventDefault();
              onAddToCart(product);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-4 py-2 flex items-center gap-2"
            disabled={product.stock === 0}
          >
            <ShoppingCart className="w-4 h-4" />
            {product.stock === 0 ? 'Out of Stock' : 'Add'}
          </Button>
        </div>

        {product.stock > 0 && product.stock < 10 && (
          <p data-testid={`product-stock-${product.id}`} className="text-xs text-yellow-500 mt-3">
            Only {product.stock} left in stock!
          </p>
        )}
      </div>
    </motion.div>
  );
};
