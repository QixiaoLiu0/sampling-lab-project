import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { Users, Shield, Crown, Check, Eye, EyeOff, Loader2, AlertCircle, Info } from 'lucide-react';
import { useUser } from '../contexts/UserContext';
import type { UserRole } from '../contexts/UserContext';
import { motion } from 'motion/react';
import PageTransition from '../components/PageTransition';
import AnimatedButton from '../components/AnimatedButton';

export default function LoginPage() {
  const { role } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const { login } = useUser();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const getRoleInfo = () => {
    switch (role) {
      case 'staff':
        return {
          title: 'Staff Login',
          icon: Users,
          gradientFrom: 'from-teal-400',
          gradientTo: 'to-cyan-600',
          borderColor: 'border-teal-500',
          demoUser: 'staff',
          demoPass: 'staff123'
        };
      case 'admin':
        return {
          title: 'Admin Login',
          icon: Shield,
          gradientFrom: 'from-blue-400',
          gradientTo: 'to-indigo-600',
          borderColor: 'border-blue-500',
          demoUser: 'admin',
          demoPass: 'admin123'
        };
      case 'superadmin':
        return {
          title: 'Super Admin Login',
          icon: Crown,
          gradientFrom: 'from-purple-400',
          gradientTo: 'to-pink-600',
          borderColor: 'border-purple-500',
          demoUser: 'superadmin',
          demoPass: 'super123'
        };
      default:
        return {
          title: 'Login',
          icon: Users,
          gradientFrom: 'from-gray-400',
          gradientTo: 'to-gray-600',
          borderColor: 'border-gray-500',
          demoUser: 'demo',
          demoPass: 'demo123'
        };
    }
  };

  const roleInfo = getRoleInfo();
  const Icon = roleInfo.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (username && password) {
      setIsLoading(true);
      // Simulate loading
      await new Promise(resolve => setTimeout(resolve, 800));

      const success = login(username, password);

      if (success) {
        navigate('/dashboard');
      } else {
        setIsLoading(false);
        setError('Invalid username or password. Please check the demo credentials below.');
      }
    }
  };

  const isFormValid = username.length > 0 && password.length > 0;

  return (
    <PageTransition>
      <div className="min-h-screen bg-[#e1e4eb] flex items-center justify-center p-4">
        <div className="w-full max-w-4xl">
          {/* Icon Container - overlapping the card */}
          <div className="flex justify-center mb-[-60px] relative z-10">
            <div className="bg-gradient-to-br from-slate-600 to-slate-700 p-6 rounded-full shadow-2xl border-4 border-slate-500">
              <Icon className={`w-10 h-10 ${
                role === 'staff' ? 'text-cyan-400' :
                role === 'admin' ? 'text-blue-400' :
                'text-purple-400'
              }`} />
            </div>
          </div>

          {/* Main Card */}
          <div className="bg-[#C0D0DF] rounded-2xl shadow-2xl p-8 pt-20 border-4 border-slate-400">
            {/* Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">{roleInfo.title}</h1>
              <p className="text-slate-700">Enter your credentials</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
              {/* Left Column: Login Form */}
              <div>
                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-100 border-2 border-red-400 rounded-xl p-4 flex items-start gap-3 mb-4"
                  >
                    <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <p className="text-red-700 text-sm">{error}</p>
                  </motion.div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="username" className="block font-semibold text-slate-900 mb-2">
                      Username
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        id="username"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value);
                          setError('');
                        }}
                        placeholder="Enter username"
                        className="w-full px-4 py-3 bg-white border-2 border-slate-400 rounded-xl text-slate-900 placeholder-slate-500 focus:ring-0 focus:border-blue-500 outline-none transition"
                      />
                      {username && (
                        <Check className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-400" />
                      )}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="block font-semibold text-slate-900 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError('');
                        }}
                        placeholder="Enter password"
                        className="w-full px-4 py-3 bg-white border-2 border-slate-400 rounded-xl text-slate-900 placeholder-slate-500 focus:ring-0 focus:border-blue-500 outline-none transition pr-12"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-600 hover:text-slate-800"
                      >
                        {showPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={!isFormValid || isLoading}
                    whileHover={{ scale: isFormValid && !isLoading ? 1.02 : 1 }}
                    whileTap={{ scale: isFormValid && !isLoading ? 0.98 : 1 }}
                    className={`w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-slate-900 font-bold py-4 rounded-xl transition shadow-lg hover:shadow-xl flex items-center justify-center gap-2 ${
                      !isFormValid || isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:from-yellow-400 hover:to-yellow-500'
                    }`}
                  >
                    Sign In
                    {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => navigate('/')}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full bg-transparent text-slate-900 font-semibold py-4 rounded-xl border-2 border-slate-400 hover:bg-slate-300 transition"
                  >
                    Back
                  </motion.button>
                </form>
              </div>

              {/* Right Column: Demo Credentials Helper */}
              <div>
                <div className="bg-blue-50 border-2 border-blue-300 rounded-xl p-6 h-full">
                  <div className="flex items-start gap-3 mb-4">
                    <Info className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h3 className="text-blue-900 font-bold text-lg mb-1">Demo Credentials</h3>
                      <p className="text-blue-700 text-sm mb-4">Click any credential to auto-fill the form</p>
                    </div>
                  </div>
                  <div className="space-y-3 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setUsername('staff');
                    setPassword('staff123');
                    setError('');
                  }}
                  className="w-full bg-white hover:bg-slate-100 rounded-lg p-3 border border-slate-300 hover:border-cyan-500 transition text-left"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4 text-cyan-600" />
                    <span className="text-cyan-700 font-semibold">Staff</span>
                  </div>
                  <p className="text-slate-700 text-xs">
                    Username: <span className="text-slate-900 font-mono">staff</span> |
                    Password: <span className="text-slate-900 font-mono">staff123</span>
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsername('admin');
                    setPassword('admin123');
                    setError('');
                  }}
                  className="w-full bg-white hover:bg-slate-100 rounded-lg p-3 border border-slate-300 hover:border-blue-500 transition text-left"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Shield className="w-4 h-4 text-blue-600" />
                    <span className="text-blue-700 font-semibold">Admin</span>
                  </div>
                  <p className="text-slate-700 text-xs">
                    Username: <span className="text-slate-900 font-mono">admin</span> |
                    Password: <span className="text-slate-900 font-mono">admin123</span>
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUsername('superadmin');
                    setPassword('super123');
                    setError('');
                  }}
                  className="w-full bg-white hover:bg-slate-100 rounded-lg p-3 border border-slate-300 hover:border-purple-500 transition text-left"
                >
                  <div className="flex items-center gap-2 mb-1">
                    <Crown className="w-4 h-4 text-purple-600" />
                    <span className="text-purple-700 font-semibold">Super Admin</span>
                  </div>
                  <p className="text-slate-700 text-xs">
                    Username: <span className="text-slate-900 font-mono">superadmin</span> |
                    Password: <span className="text-slate-900 font-mono">super123</span>
                  </p>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-slate-400/30 text-center">
          <p className="text-sm text-slate-700">
            Not finding your login?{' '}
            <button className="text-blue-600 hover:text-blue-700 transition font-semibold">
              Add another account type
            </button>{' '}
            <span className="text-slate-600">(Admin required)</span>
          </p>
        </div>
      </div>
    </div>
  </div>
</PageTransition>
);
}