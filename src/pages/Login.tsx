import { useState } from 'react';
import { signInWithPopup } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Briefcase, User, ShieldCheck } from 'lucide-react';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async (role: 'user' | 'admin') => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      // Check if user exists in Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // Create new user profile
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: user.displayName || 'User',
          email: user.email || '',
          skills: '',
          role: role
        });
        toast.success(`Welcome to JobPortal as a ${role}!`);
      } else {
        toast.success('Welcome back!');
      }
      
      navigate('/dashboard');
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Failed to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto py-20">
      <div className="bg-white p-10 rounded-[2.5rem] border border-neutral-100 shadow-xl text-center">
        <div className="w-16 h-16 bg-neutral-50 rounded-2xl flex items-center justify-center mx-auto mb-8">
          <Briefcase className="text-primary w-8 h-8" />
        </div>
        <h2 className="text-3xl font-extrabold text-neutral-900 mb-4">Join JobPortal</h2>
        <p className="text-neutral-600 mb-10">
          Choose your role to get started with your career journey.
        </p>

        <div className="space-y-4">
          <button
            onClick={() => handleGoogleLogin('user')}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-neutral-900 text-white py-4 rounded-2xl font-bold hover:bg-neutral-800 transition-all disabled:opacity-50"
          >
            <User className="w-5 h-5" />
            Continue as Student
          </button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-neutral-400">OR</span>
            </div>
          </div>

          <button
            onClick={() => handleGoogleLogin('admin')}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white text-neutral-900 border-2 border-neutral-900 py-4 rounded-2xl font-bold hover:bg-neutral-50 transition-all disabled:opacity-50"
          >
            <ShieldCheck className="w-5 h-5" />
            Continue as Admin
          </button>
        </div>

        <p className="mt-8 text-xs text-neutral-400">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
