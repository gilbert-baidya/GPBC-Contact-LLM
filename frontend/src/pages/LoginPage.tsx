import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement | null>(null);

  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/';

  useEffect(() => {
    const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

    if (!googleClientId) {
      return;
    }

    let isMounted = true;

    const handleCredentialResponse = async (response: google.accounts.id.CredentialResponse) => {
      if (!response.credential) {
        toast.error('Google sign-in was cancelled or did not complete.');
        return;
      }

      setIsGoogleLoading(true);

      try {
        const result = await loginWithGoogle(response.credential);

        if (result.success) {
          toast.success('Welcome back!');
          navigate(from, { replace: true });
        } else {
          toast.error(result.error || 'Google sign-in failed. Please try again.');
        }
      } catch (error) {
        toast.error('Google sign-in failed. Please try again.');
      } finally {
        if (isMounted) {
          setIsGoogleLoading(false);
        }
      }
    };

    const renderGoogleButton = () => {
      if (!isMounted || !googleButtonRef.current || !window.google?.accounts?.id) {
        return;
      }

      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleCredentialResponse,
        cancel_on_tap_outside: true,
      });

      window.google.accounts.id.renderButton(googleButtonRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        logo_alignment: 'left',
        width: 336,
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return () => {
        isMounted = false;
      };
    }

    const existingScript = document.querySelector<HTMLScriptElement>('script[src="https://accounts.google.com/gsi/client"]');

    if (existingScript) {
      existingScript.addEventListener('load', renderGoogleButton, { once: true });
      existingScript.addEventListener('error', () => toast.error('Google sign-in is unavailable right now.'), { once: true });

      return () => {
        isMounted = false;
        existingScript.removeEventListener('load', renderGoogleButton);
      };
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    script.onerror = () => toast.error('Google sign-in is unavailable right now.');
    document.head.appendChild(script);

    return () => {
      isMounted = false;
      script.onload = null;
      script.onerror = null;
    };
  }, [from, loginWithGoogle, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    setIsLoading(true);

    try {
      const result = await login(email, password);
      
      if (result.success) {
        toast.success('Welcome back!');
        navigate(from, { replace: true });
      } else {
        toast.error(result.error || 'Invalid email or password');
      }
    } catch (error) {
      toast.error('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo & Header */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center mb-3">
            <img 
              src="/gpbc-church-contact.png" 
              alt="Grace and Praise Bangladeshi Church" 
              style={{
                height: '140px',
                width: 'auto',
                marginBottom: '12px',
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 14px rgba(255, 215, 0, 0.25))'
              }}
              loading="eager"
            />
          </div>
          <div 
            style={{
              fontSize: '20px',
              fontWeight: 600,
              color: '#F5D98F',
              letterSpacing: '0.4px',
              marginBottom: '6px',
              textAlign: 'center'
            }}
          >
            Grace and Praise Bangladeshi Church
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">GPBC Contact System</h1>
          <p className="text-gray-400">Sign in to access the dashboard</p>
        </div>

        {/* Login Card */}
        <div className="bg-gray-800 rounded-2xl shadow-2xl border border-gray-700 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type="email"
                  className="w-full pl-10 pr-4 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                  placeholder="admin@gracepraise.church"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  autoFocus
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="w-full pl-10 pr-10 py-3 bg-gray-900 border border-gray-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white font-semibold rounded-lg shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-gray-700" />
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">or</span>
            <div className="h-px flex-1 bg-gray-700" />
          </div>

          <div className="flex flex-col items-center gap-3">
            {import.meta.env.VITE_GOOGLE_CLIENT_ID ? (
              <>
                <div className={isGoogleLoading ? 'pointer-events-none opacity-60' : ''} ref={googleButtonRef} />
                {isGoogleLoading && (
                  <div className="flex items-center gap-2 text-sm text-gray-400">
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                    Verifying Google account...
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-gray-400 text-center">
                Google sign-in is not configured for this environment.
              </p>
            )}
          </div>

          {/* Login Hints */}
          <div className="mt-6 p-4 bg-gray-900 border border-gray-700 rounded-lg">
            <p className="text-xs font-semibold text-yellow-400 mb-2">🔑 Default Admin Login:</p>
            <div className="space-y-1 text-xs text-gray-300">
              <p>Email: <code className="bg-gray-800 px-2 py-0.5 rounded text-yellow-300">admin@gpbc.org</code></p>
              <p>Password: <code className="bg-gray-800 px-2 py-0.5 rounded text-yellow-300">Admin123!</code></p>
            </div>
            <p className="mt-2 text-[10px] text-gray-500 italic">
              * Change default password after first login
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
