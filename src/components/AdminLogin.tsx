
'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface AdminLoginProps {
  onLoginSuccess: (role: string, id: string, name: string) => void;
}

const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [siteName, setSiteName] = useState("Admin Panel");
  const [siteLogo, setSiteLogo] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const savedSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
    if (savedSettings.name) {
        setSiteName(savedSettings.name);
    }
    if (savedSettings.logo) {
        setSiteLogo(savedSettings.logo);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const superAdminPass = 'superadmin';
    if (password === superAdminPass) {
      toast({ title: 'Welcome, Admin!', description: 'You have successfully logged in.' });
      onLoginSuccess('superadmin', 'superadmin', 'Admin');
      return;
    }

    try {
      const managers = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
      const manager = managers.find(m => m.password === password);
      
      if (manager) {
        toast({ title: `Welcome, ${manager.name}!`, description: 'You have successfully logged in.' });
        onLoginSuccess('manager', manager.id, manager.name);
        return;
      }
    } catch (e) {
      console.error("Could not parse manager passwords:", e);
    }

    setError('Invalid password. Please try again.');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center">
      <div className="w-full max-w-sm mx-auto p-8 bg-white rounded-2xl shadow-lg">
        {siteLogo && (
          <img src={siteLogo} alt={`${siteName} Logo`} className="h-14 w-auto mx-auto mb-6" />
        )}
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Admin & Manager Access</h1>
        <p className="text-gray-600 mb-6">Enter your password to access the dashboard.</p>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <Input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              className="h-12 text-base p-3 rounded-xl border-gray-300 focus:border-primary focus:ring-primary text-center"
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
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button
            type="submit"
            className="w-full bg-primary text-white hover:bg-primary/90 font-bold h-12 rounded-full text-base"
          >
            Login
          </Button>
        </form>
        <div className="mt-6 text-center">
          <Button variant="link" className="text-sm" onClick={() => router.push('/')}>
            Go to Homepage
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;

    