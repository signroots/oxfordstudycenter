// components/Login.jsx
import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, AlertCircle, CheckCircle } from 'lucide-react';
import { authService } from '../services/auth.service';

const Login = ({ onLogin }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      const response = await authService.login({
        email: formData.email,
        password: formData.password,
      });

      console.log('Login Response:', response);

      const { token, admin } = response.data;

      // Store token and user data
      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUser', JSON.stringify(admin));

      // Call onLogin callback
      onLogin({
        name: admin.email.split('@')[0],
        email: admin.email,
        _id: admin._id,
      });
    } catch (err) {
      console.error('Auth Error:', err);

      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        'Something went wrong. Please try again.';

      setErrors({ auth: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: '' });
    }
    if (errors.auth) {
      setErrors({ ...errors, auth: '' });
    }
  };

  const features = [
    'Manage Courses',
    'Track Enrollments',
    'Publish News',
  ];

  return (
    <div className="min-h-screen flex">
      {/* ── LEFT branded panel (hidden on mobile) ── */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-b from-blue-900 to-blue-800 flex-col items-center justify-center p-12 relative overflow-hidden">
        {/* Decorative floating circles */}
        <div className="absolute top-[-80px] right-[-80px] w-64 h-64 rounded-full bg-blue-400/10 pointer-events-none" />
        <div className="absolute bottom-[-100px] left-[-60px] w-80 h-80 rounded-full bg-blue-600/20 pointer-events-none" />
        <div className="absolute top-1/2 right-[-40px] w-40 h-40 rounded-full bg-blue-400/10 pointer-events-none" />

        <div className="relative z-10 max-w-sm text-center">
          {/* Logo */}
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-2xl mb-8 p-3 shadow-xl">
            <img src="/oweoc-logo.png" alt="OWEOC Logo" className="w-full h-full object-contain" />
          </div>

          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            OWEOC Admin Portal
          </h1>
          <p className="text-blue-400 text-lg mb-10">
            Secure access to manage your content
          </p>

          {/* Feature bullets */}
          <ul className="space-y-4 text-left">
            {features.map((feat) => (
              <li key={feat} className="flex items-center gap-3">
                <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-400/20 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 text-blue-400" />
                </span>
                <span className="text-blue-200 font-medium">{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── RIGHT login form ── */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white p-6 md:p-12">
        {/* Mobile-only branded header */}
        <div className="md:hidden flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-3 p-2 shadow-lg border border-gray-100">
            <img src="/oweoc-logo.png" alt="OWEOC Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800">OWEOC Admin Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Secure access to manage your content</p>
        </div>

        <div className="w-full max-w-sm">
          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-800">Welcome Back</h2>
            <p className="text-gray-500 mt-1">Sign in to your account</p>
          </div>

          {/* Auth error */}
          {errors.auth && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">{errors.auth}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="admin@example.com"
                  autoComplete="email"
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg outline-none transition-all focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
                    errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'
                  }`}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className={`w-full pl-10 pr-12 py-3 border rounded-lg outline-none transition-all focus:ring-2 focus:ring-blue-600 focus:border-blue-600 ${
                    errors.password ? 'border-red-500 bg-red-50' : 'border-gray-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500">{errors.password}</p>
              )}
            </div>

            {/* Remember me & Forgot password */}
            <div className="flex items-center justify-between">
              <label className="flex items-center cursor-pointer gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
                />
                Remember me
              </label>
              <button
                type="button"
                className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Forgot password?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-600/25"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Footer note */}
          <p className="mt-8 text-center text-xs text-gray-400">
            Protected admin area. Unauthorized access is prohibited.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
