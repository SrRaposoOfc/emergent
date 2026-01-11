import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from './ui/button';

export const Navbar = ({ cartCount = 0 }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav data-testid="navbar" className="fixed top-0 w-full z-50 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" data-testid="logo-link" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
            <span className="text-white font-bold text-xl">V</span>
          </div>
          <span className="text-2xl font-bold tracking-tight">VapeStore</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/products" data-testid="products-nav-link" className="text-gray-400 hover:text-white transition-colors">
            Products
          </Link>
          {user && (
            <Link to="/profile" data-testid="orders-nav-link" className="text-gray-400 hover:text-white transition-colors">
              My Orders
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin/dashboard" data-testid="admin-nav-link" className="text-gray-400 hover:text-white transition-colors flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
              Admin
            </Link>
          )}
        </div>

        <div className="flex items-center gap-4">
          <Link to="/cart" data-testid="cart-nav-link">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span data-testid="cart-count-badge" className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link to="/profile" data-testid="profile-nav-link">
                <Button variant="ghost" size="icon">
                  <User className="w-5 h-5" />
                </Button>
              </Link>
              <Button onClick={handleLogout} data-testid="logout-button" variant="ghost" size="icon">
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          ) : (
            <Link to="/login" data-testid="login-nav-link" className="hidden md:block">
              <Button data-testid="login-button" className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6">
                Login
              </Button>
            </Link>
          )}

          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMenuOpen(!menuOpen)} data-testid="mobile-menu-button">
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div data-testid="mobile-menu" className="md:hidden bg-[#0A0A0A] border-t border-white/5 p-6 space-y-4">
          <Link to="/products" data-testid="mobile-products-link" className="block text-gray-400 hover:text-white transition-colors" onClick={() => setMenuOpen(false)}>
            Products
          </Link>
          {user && (
            <Link to="/profile" data-testid="mobile-orders-link" className="block text-gray-400 hover:text-white transition-colors" onClick={() => setMenuOpen(false)}>
              My Orders
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin/dashboard" data-testid="mobile-admin-link" className="block text-gray-400 hover:text-white transition-colors" onClick={() => setMenuOpen(false)}>
              Admin Dashboard
            </Link>
          )}
          {user ? (
            <Button onClick={handleLogout} data-testid="mobile-logout-button" variant="ghost" className="w-full justify-start">
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          ) : (
            <Link to="/login" data-testid="mobile-login-link" onClick={() => setMenuOpen(false)}>
              <Button data-testid="mobile-login-button" className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full">
                Login
              </Button>
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};
