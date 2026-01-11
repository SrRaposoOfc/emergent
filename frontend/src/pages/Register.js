import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await register(email, password, name);
      toast.success('Registration successful!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        data-testid="register-form"
        className="glass p-8 md:p-12 rounded-2xl max-w-md w-full"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <h1 data-testid="register-title" className="text-3xl font-bold mb-2">Create Account</h1>
          <p className="text-gray-400">Join VapeStore today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="text-sm text-gray-400 mb-2 block">
              Full Name
            </label>
            <Input
              id="name"
              data-testid="name-input"
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="bg-[#0A0A0A] border-white/10 text-white"
            />
          </div>

          <div>
            <label htmlFor="email" className="text-sm text-gray-400 mb-2 block">
              Email
            </label>
            <Input
              id="email"
              data-testid="email-input"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-[#0A0A0A] border-white/10 text-white"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm text-gray-400 mb-2 block">
              Password
            </label>
            <Input
              id="password"
              data-testid="password-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="bg-[#0A0A0A] border-white/10 text-white"
            />
          </div>

          <Button
            data-testid="register-submit-button"
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-full py-6 text-lg glow"
          >
            {loading ? 'Creating account...' : 'Register'}
          </Button>
        </form>

        <p className="text-center mt-6 text-gray-400">
          Already have an account?{' '}
          <Link to="/login" data-testid="login-link" className="text-blue-400 hover:text-blue-300">
            Login here
          </Link>
        </p>

        <Link to="/" data-testid="back-home-link" className="block text-center mt-4 text-gray-500 hover:text-gray-400">
          Back to Home
        </Link>
      </motion.div>
    </div>
  );
}
