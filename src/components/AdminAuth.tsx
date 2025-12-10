
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Eye, EyeOff } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword } from 'firebase/auth';
import { useAuth } from '@/firebase';

interface AdminAuthProps {
  onAuthenticated: (name: string, role: string) => void;
}

const ADMIN_PASSWORD = 'Vkb@2580456'; 

const GoogleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 48 48">
        <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"></path>
        <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z"></path>
        <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.211 35.091 26.715 36 24 36c-5.202 0-9.619-3.317-11.283-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"></path>
        <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.012 36.49 44 30.686 44 24c0-1.341-.138-2.65-.389-3.917z"></path>
    </svg>
);


const AdminAuth: React.FC<AdminAuthProps> = ({ onAuthenticated }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const auth = useAuth();
  const [siteName, setSiteName] = useState("Clipik");
  const [siteLogo, setSiteLogo] = useState<string | null>(null);

  useEffect(() => {
    const savedSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
    if (savedSettings.name) {
        setSiteName(savedSettings.name);
    }
    if (savedSettings.logo) {
        setSiteLogo(savedSettings.logo);
    }
    if (sessionStorage.getItem('isAdminAuthenticated') === 'true') {
        const name = sessionStorage.getItem('userName') || '';
        const role = sessionStorage.getItem('adminRole') || '';
        onAuthenticated(name, role);
    }
  }, [onAuthenticated]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    let managerPasswords: { id: string, name: string, password: string }[] = [];
    try {
        managerPasswords = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
    } catch(e) {
        console.error("Could not parse manager passwords", e);
    }
    
    let role = null;
    let uploaderId = null;
    let name = null;
    
    // Check for superadmin password
    if (email === 'admin' && password === ADMIN_PASSWORD) {
        role = 'superadmin';
        uploaderId = 'superadmin';
        name = 'Vikas';
    } else {
        // Check for manager passwords (using email as a simple password field)
        const foundManager = managerPasswords.find(m => m.password === email);
        if (foundManager) {
            role = 'manager';
            uploaderId = foundManager.id;
            name = foundManager.name ? foundManager.name.split(' ')[0] : 'Manager';
        }
    }
    
    // Check for firebase user
    if (!role) {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            role = 'manager';
            uploaderId = user.uid;
            name = user.displayName || user.email?.split('@')[0] || 'Manager';
        } catch (firebaseError: any) {
             if (firebaseError.code === 'auth/invalid-credential' || firebaseError.code === 'auth/wrong-password' || firebaseError.code === 'auth/user-not-found') {
                setError('Invalid credentials. Please try again.');
             } else {
                setError('An unexpected error occurred.');
                console.error(firebaseError);
             }
             return;
        }
    }


    if (role && uploaderId && name) {
      let displayName = name;
      if (role === 'manager' && displayName.length > 10) {
        displayName = displayName.substring(0, 10) + '..';
      }

      const roleName = role === 'superadmin' ? 'an Admin' : 'a Manager';
      toast({
        title: `Welcome, ${name}!`,
        description: `You are now logged in as ${roleName}.`,
      });
      sessionStorage.setItem('isAdminAuthenticated', 'true');
      sessionStorage.setItem('adminRole', role);
      sessionStorage.setItem('uploaderId', uploaderId);
      sessionStorage.setItem('userName', displayName); 
      onAuthenticated(displayName, role);
    } else {
      setError('Invalid credentials. Please try again.');
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const role = 'manager';
      const uploaderId = user.uid;
      const name = user.displayName || user.email?.split('@')[0] || 'Manager';

      let displayName = name;
      if (displayName.length > 10) {
        displayName = displayName.substring(0, 10) + '..';
      }

      toast({
        title: `Welcome, ${name}!`,
        description: `You are now logged in as a Manager.`,
      });
      sessionStorage.setItem('isAdminAuthenticated', 'true');
      sessionStorage.setItem('adminRole', role);
      sessionStorage.setItem('uploaderId', uploaderId);
      sessionStorage.setItem('userName', displayName);
      onAuthenticated(displayName, role);

    } catch (error) {
      console.error('Error signing in with Google', error);
      setError('Failed to sign in with Google. Please try again.');
    }
  };


  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 font-sans">
      <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-2xl shadow-lg">
        <div className="text-center space-y-4">
          {siteLogo && (
              <img src={siteLogo} alt={`${siteName} Logo`} className="h-14 w-auto mx-auto" />
          )}
          <h1 className="text-3xl font-bold text-gray-900">Welcome to {siteName}</h1>
        </div>
        
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700" htmlFor="email">Email</label>
            <Input
              id="email"
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              className="h-12 text-base p-3 rounded-xl border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              required
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700" htmlFor="password">Password</label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="h-12 text-base p-3 rounded-xl border-gray-300 focus:border-gray-400 focus:ring-gray-400"
                required
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5 text-gray-500" /> : <Eye className="h-5 w-5 text-gray-500" />}
              </Button>
            </div>
          </div>
          {error && <p className="text-sm text-red-600 text-center">{error}</p>}
           <a href="#" className="block text-sm font-semibold text-gray-800 hover:underline text-left">Forgotten your password?</a>
          <Button
            type="submit"
            className="w-full bg-primary text-white hover:bg-primary/90 font-bold h-12 rounded-full text-base"
          >
            Log in
          </Button>
        </form>

        <div className="relative flex items-center">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="flex-shrink mx-4 text-sm font-semibold text-gray-500">OR</span>
            <div className="flex-grow border-t border-gray-300"></div>
        </div>

         <Button
              onClick={handleGoogleSignIn}
              variant="outline"
              className="w-full h-12 rounded-full text-base font-semibold flex items-center justify-center gap-3 border-gray-300 hover:bg-gray-50"
          >
              <GoogleIcon />
              Continue with Google
          </Button>
          <div className="text-center text-xs text-gray-500 pt-4">
              <p>By continuing, you agree to {siteName}&apos;s <a href="#" className="font-semibold underline">Terms of Service</a> and acknowledge you&apos;ve read our <a href="#" className="font-semibold underline">Privacy Policy</a>.</p>
          </div>
      </div>
    </div>
  );
};

export default AdminAuth;
