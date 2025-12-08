
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';

interface AdminAuthProps {
  onAuthenticated: () => void;
}

const ADMIN_PASSWORD = 'Vkb@2580456'; // This is the hardcoded password

const AdminAuth: React.FC<AdminAuthProps> = ({ onAuthenticated }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    const managerPasswords = JSON.parse(localStorage.getItem('managerPasswords') || '[]').map(p => p.password);
    const validPasswords = [ADMIN_PASSWORD, ...managerPasswords];

    if (validPasswords.includes(password)) {
      toast({
        title: 'Success!',
        description: 'You are now logged in as an administrator.',
      });
      sessionStorage.setItem('isAdminAuthenticated', 'true');
      onAuthenticated();
    } else {
      setError('Invalid password. Please try again.');
    }
  };

  React.useEffect(() => {
    // Check session storage on component mount
    if (sessionStorage.getItem('isAdminAuthenticated') === 'true') {
      onAuthenticated();
    }
  }, [onAuthenticated]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <img 
            src="https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"
            alt="Pindown Logo" 
            className="h-14 w-auto object-contain mx-auto mb-4"
            onError={(e : any) => {
              e.target.onerror = null; 
              e.target.src = "https://placehold.co/100x48/F87171/FFFFFF?text=Pindown"
            }}
          />
          <h1 className="text-2xl font-bold">Admin Access</h1>
          <p className="text-gray-500">Enter the password to manage content.</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <Input
              id="password"
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError('');
              }}
              className="text-base p-3"
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button
            type="submit"
            className="w-full bg-red-600 text-white hover:bg-red-700 font-bold py-3"
          >
            Continue
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AdminAuth;
