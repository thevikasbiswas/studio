
'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

interface LoginModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onOpenChange }) => {
  const auth = useAuth();
  const [siteLogo, setSiteLogo] = useState<string | undefined>(undefined);
  const [siteName, setSiteName] = useState("");
  const [siteDescription, setSiteDescription] = useState("");


  useEffect(() => {
    if (isOpen) {
      const settings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
      setSiteLogo(settings.logo);
      setSiteName(settings.name);
      setSiteDescription(settings.description);

      if (settings.themeColorHsl) {
        document.documentElement.style.setProperty('--primary', settings.themeColorHsl);
      }
    }
  }, [isOpen]);

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      onOpenChange(false);
    } catch (error) {
      console.error('Error signing in with Google', error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0">
        <div className="flex flex-col items-center justify-center text-center p-10">
          {siteLogo && (
            <img 
              src={siteLogo}
              alt={siteName + " Logo"}
              className="h-14 w-auto object-contain mb-6"
            />
          )}
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              Welcome to {siteName}
            </DialogTitle>
            <DialogDescription className="px-4 text-sm pt-1">
              {siteDescription}
            </DialogDescription>
          </DialogHeader>
          <div className="pt-8 w-full">
            <Button
              onClick={handleGoogleSignIn}
              className="w-full bg-primary text-white hover:bg-primary/90"
            >
              Continue with Google
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoginModal;

    

