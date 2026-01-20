import { useState } from 'react';
import { X, Check, AlertCircle, Loader2, Phone } from 'lucide-react';
import { api } from '../services/api';
import { Logo } from './Logo';
import { auth, RecaptchaVerifier, signInWithPhoneNumber } from '../services/firebase';

// Extend Window interface for recaptchaVerifier
declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}

interface InviteCodeEntryProps {
  onSuccess: (name: string, language: 'en' | 'am' | 'or' | 'ti', inviteCode: string) => void;
  onCancel?: () => void;
  onBack?: () => void;
  inviteToken: string;
}

export function InviteCodeEntry({ onSuccess, onCancel, onBack, inviteToken }: InviteCodeEntryProps) {
  const [step, setStep] = useState<'code' | 'phone' | 'otp' | 'profile'>('code');
  const [code, setCode] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState<'en' | 'am' | 'or' | 'ti'>('en');
  const [error, setError] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsValidating(true);

    try {
      const result = await api.validateInviteCode(code);
      if (result.valid) {
        setStep('phone');
      } else {
        setError(result.message || 'Invalid invite code');
      }
    } catch (err) {
      setError('Failed to verify code. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsValidating(true);

    try {
      // Skip Firebase OTP for now - just validate phone format
      if (!phone.startsWith('+')) {
        throw new Error('Phone number must start with country code (e.g., +251)');
      }
      
      // Simulate OTP sending
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setIsValidating(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsValidating(true);

    try {
      // Skip Firebase OTP verification for now - accept any 6-digit code
      if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
        throw new Error('Please enter a valid 6-digit code');
      }
      
      // Simulate OTP verification
      await new Promise(resolve => setTimeout(resolve, 1000));
      setStep('profile');
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setIsValidating(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSigningUp(true);

    try {
      const result = await api.signup({
        name,
        password,
        email: '', // Email will be extracted from token
        phone, // Add phone number
        language,
        inviteToken: code
      });
      
      // Store token and redirect
      localStorage.setItem('auth_token', result.token);
      onSuccess(name, language, code);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to create account");
    } finally {
      setIsSigningUp(false);
    }
  };

  if (step === 'code') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 space-y-6">
          {(onCancel || onBack) && (
            <button 
              type="button"
              onClick={onCancel || onBack} 
              className="text-gray-400 hover:text-gray-600"
              title="Close or go back"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          
          <div className="text-center space-y-2">
            <Logo size="md" className="mx-auto" />
            <h2 className="text-gray-900">Enter Invite Code</h2>
            <p className="text-gray-600 text-sm">
              Your team admin sent this to you. No code = no signup.
            </p>
          </div>

          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label htmlFor="code" className="block text-sm text-gray-700 mb-2">
                Invite Code
              </label>
              <input
                id="code"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter your code"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            {error && (
              <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <div className="text-xs text-gray-500">
              <p>Contact your admin for an invite code</p>
            </div>

            <button
              type="submit"
              disabled={isValidating || !code.trim()}
              className="w-full bg-orange-500 text-white py-3 px-6 rounded-xl hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isValidating ? 'Verifying...' : 'Continue'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (step === 'phone') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
              <Phone className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-gray-900">Verify Phone Number</h2>
            <p className="text-gray-600 text-sm">We'll send an OTP to verify your phone</p>
          </div>

          <form onSubmit={handleSendOTP} className="space-y-4">
            <div>
              <label htmlFor="phone" className="block text-sm text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251912345678"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
            </div>

            <div className="text-xs text-gray-500">
              <p>For testing: Enter any phone number with country code</p>
            </div>

            {error && (
              <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isValidating || !phone.trim()}
              className="w-full bg-orange-500 text-white py-3 px-6 rounded-xl hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isValidating ? 'Sending OTP...' : 'Send OTP'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (step === 'otp') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-gray-900">Enter OTP</h2>
            <p className="text-gray-600 text-sm">Check your phone for the verification code</p>
          </div>

          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <label htmlFor="otp" className="block text-sm text-gray-700 mb-2">
                Verification Code
              </label>
              <input
                id="otp"
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-center text-lg tracking-widest"
                maxLength={6}
                required
              />
            </div>

            {error && (
              <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isValidating || otp.length !== 6}
              className="w-full bg-orange-500 text-white py-3 px-6 rounded-xl hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isValidating ? 'Verifying...' : 'Verify OTP'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (step === 'profile') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-gray-900">Create Your Profile</h2>
            <p className="text-gray-600 text-sm">
              Set up your login details
            </p>
          </div>

          <form onSubmit={handleCreateProfile} className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm text-gray-700 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label htmlFor="language" className="block text-sm text-gray-700 mb-2">
                  Preferred Language
                </label>
                <select
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                >
                  <option value="en">English</option>
                  <option value="am">Amharic (አማርኛ)</option>
                  <option value="om">Afaan Oromo</option>
                  <option value="ti">Tigrigna (ትግርኛ)</option>
                </select>
              </div>

            {error && (
              <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-xl">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={isSigningUp || !name.trim() || !password.trim()}
              className="w-full bg-orange-500 text-white py-3 px-6 rounded-xl hover:bg-orange-600 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSigningUp && <Loader2 className="w-5 h-5 animate-spin" />}
              {isSigningUp ? 'Creating Account...' : 'Get Started'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return null;
}