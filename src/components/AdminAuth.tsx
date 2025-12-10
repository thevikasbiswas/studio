
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Eye, EyeOff } from 'lucide-react';

interface AdminAuthProps {
  onAuthenticated: (name: string, role: string) => void;
}

const ADMIN_PASSWORD = 'Vkb@2580456'; // This is the hardcoded password

const AdminAuth: React.FC<AdminAuthProps> = ({ onAuthenticated }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (sessionStorage.getItem('isAdminAuthenticated') === 'true') {
        const name = sessionStorage.getItem('userName') || '';
        const role = sessionStorage.getItem('adminRole') || '';
        onAuthenticated(name, role);
    }
  }, [onAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    let managerPasswords: { id: string, name: string, password: string }[] = [];
    try {
        managerPasswords = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
    } catch(e) {
        console.error("Could not parse manager passwords", e);
    }
    
    let role = null;
    let uploaderId = null;
    let name = null;
    
    if (password === ADMIN_PASSWORD) {
        role = 'superadmin';
        uploaderId = 'superadmin';
        name = 'Vikas';
    } else {
        const foundManager = managerPasswords.find(m => m.password === password);
        if (foundManager) {
            role = 'manager';
            uploaderId = foundManager.id;
            name = foundManager.name ? foundManager.name.split(' ')[0] : 'Manager';
        }
    }

    if (role && uploaderId && name) {
      let displayName = name;
      // Only truncate manager names, not the admin's name
      if (role === 'manager' && displayName.length > 10) {
        displayName = displayName.substring(0, 10) + '..';
      }

      const roleName = role === 'superadmin' ? 'an Admin' : 'a Manager';
      toast({
        title: `Welcome, ${name}!`, // Use the full name for the welcome message
        description: `You are now logged in as ${roleName}.`,
      });
      sessionStorage.setItem('isAdminAuthenticated', 'true');
      sessionStorage.setItem('adminRole', role);
      sessionStorage.setItem('uploaderId', uploaderId);
      sessionStorage.setItem('userName', displayName); // Store the (potentially truncated) name for UI
      onAuthenticated(displayName, role);
    } else {
      setError('Invalid password. Please try again.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Admin Access</h1>
          <p className="text-gray-500">Enter the password to manage content.</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              className="text-base p-3"
              required
            />
             <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-5 w-5 text-gray-500" /> : <Eye className="h-5 w-5 text-gray-500" />}
              </Button>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button
            type="submit"
            className="w-full bg-primary text-white hover:bg-primary/90 font-bold py-3"
          >
            Continue
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminAuth;
