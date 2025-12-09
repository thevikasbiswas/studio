
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { Eye, EyeOff } from 'lucide-react';

interface AdminAuthProps {
  onAuthenticated: () => void;
}

const ADMIN_PASSWORD = 'Vkb@2580456'; // This is the hardcoded password

const AdminAuth: React.FC<AdminAuthProps> = ({ onAuthenticated }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [siteSettings, setSiteSettings] = useState<{logo?: string, name?: string} | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Check session storage on component mount
    if (sessionStorage.getItem('isAdminAuthenticated') === 'true') {
      onAuthenticated();
    }
    
    // This effect runs only on the client, ensuring localStorage is available.
    try {
      const savedSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
      setSiteSettings(savedSettings);
    } catch (e) {
      console.error("Failed to parse site settings", e);
      setSiteSettings({}); // Set to an empty object on error
    } finally {
      setSettingsLoading(false); // Finished loading settings
    }

  }, [onAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();

    let managerPasswords: { id: string, password: string }[] = [];
    try {
        managerPasswords = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
    } catch(e) {
        console.error("Could not parse manager passwords", e);
    }
    
    let role = null;
    let uploaderId = null;
    
    if (password === ADMIN_PASSWORD) {
        role = 'superadmin';
        uploaderId = 'superadmin';
    } else {
        const foundManager = managerPasswords.find(m => m.password === password);
        if (foundManager) {
            role = 'manager';
            uploaderId = foundManager.id; // Use the manager's unique ID
        }
    }

    if (role && uploaderId) {
      const roleName = role === 'superadmin' ? 'an administrator' : 'a manager';
      toast({
        title: 'Success!',
        description: `You are now logged in as ${roleName}.`,
      });
      sessionStorage.setItem('isAdminAuthenticated', 'true');
      sessionStorage.setItem('adminRole', role);
      sessionStorage.setItem('uploaderId', uploaderId);
      onAuthenticated();
    } else {
      setError('Invalid password. Please try again.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="w-full max-w-sm p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <div className="flex justify-center mb-4 h-12">
            {!settingsLoading && (
              <img 
                src={siteSettings?.logo || "https://placehold.co/100x48/F87171/FFFFFF?text=Pinxel"}
                alt={(siteSettings?.name || 'Pinxel') + " Logo"}
                className="h-12 w-auto object-contain"
                onError={(e : any) => {
                  e.target.onerror = null; 
                  e.target.src = "https://placehold.co/100x48/F87171/FFFFFF?text=Pinxel"
                }}
              />
            )}
          </div>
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
