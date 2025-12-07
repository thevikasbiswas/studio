
'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';
import { useToast } from './ui/use-toast';

// Define the structure of a Pin
interface Pin {
  id: string;
  title: string;
}

interface ShareDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  pin: Pin;
  toast: ReturnType<typeof useToast>['toast'];
}

// Inline SVGs for social icons
const WhatsAppIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="28"
      height="28"
      viewBox="0 0 24 24"
    >
        <path fill="#25D366" d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 21.6c-5.333 0-9.6-4.267-9.6-9.6S6.667 2.4 12 2.4s9.6 4.267 9.6 9.6-4.267 9.6-9.6 9.6z"/>
        <path fill="#FFF" d="M16.45 14.3c-.11-.2-.37-.32-.65-.43s-1.63-.8-1.88-.89c-.25-.09-.43-.15-.62.15-.18.3-.71.89-.87 1.07-.16.18-.32.2-.6.1s-1.22-.44-2.32-1.43c-.86-.77-1.44-1.72-1.68-2.02-.24-.3-.03-.46.12-.6.14-.13.3-.34.45-.51.15-.17.2-.28.3-.47s.05-.36-.03-.51c-.08-.15-.62-1.48-.84-2.02-.23-.54-.46-.46-.62-.47-.16-.01-.34-.01-.51-.01s-.43.07-.65.32c-.22.25-.86.83-1.06 2.02-.2 1.18.23 2.3.9 3.12.68.82 1.83 2.56 4.4 3.63 2.57 1.07 3.02.88 3.57.82.55-.06 1.63-.67 1.85-1.3.23-.64.23-1.18.15-1.3-.07-.12-.25-.2-.37-.3z"/>
    </svg>
);

const FacebookIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24"
    >
        <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm3.033 7.955h-1.638c-.33 0-.58.25-.58.58v1.275h2.218l-.29 2.218H12.815V19.5H9.46V12.028H7.5V9.81h1.96V8.22c0-1.63 1.32-2.95 2.95-2.95h1.663v2.685z" fill="#1877F2"/>
    </svg>
);

const XIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24" 
        fill="currentColor">
        <rect width="24" height="24" rx="12" fill="#000000"/>
        <path d="M16.99 7.707l-2.838 4.028 3.25 4.609h-3.018l-1.928-2.73-2.22 2.73H7l3.05-4.32-3.41-4.04h3.11l1.64 2.37 1.9-2.37h3.61zm-1.25 7.64h.69l-4.88-6.96h-.78l4.97 6.96z" fill="#FFFFFF"/>
    </svg>
)


const ShareDialog: React.FC<ShareDialogProps> = ({ isOpen, onOpenChange, pin, toast }) => {
  if (!pin) return null;

  const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/download/${pin.id}` : '';
  const shareText = `Check out this pin: ${pin.title}`;

  const shareOptions = [
    {
      name: 'Copy Link',
      icon: <Copy size={28} />,
      action: () => {
        navigator.clipboard.writeText(shareUrl).then(() => {
            toast({
              title: "Copied!",
              description: "Link copied to clipboard.",
            });
        }).catch(err => {
          console.error('Failed to copy: ', err);
            toast({
              variant: "destructive",
              title: "Oops!",
              description: "Failed to copy link.",
            });
        });
        onOpenChange(false);
      },
    },
    {
      name: 'WhatsApp',
      icon: <WhatsAppIcon />,
      action: () => {
        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`, '_blank');
        onOpenChange(false);
      },
    },
    {
      name: 'Facebook',
      icon: <FacebookIcon />,
      action: () => {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
        onOpenChange(false);
      },
    },
    {
      name: 'X',
      icon: <XIcon />,
      action: () => {
        window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`, '_blank');
        onOpenChange(false);
      },
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="text-xl font-bold text-center">Share this Pin</DialogTitle>
        </DialogHeader>
        <div className="p-6 pt-2">
          <div className="grid grid-cols-4 gap-4">
            {shareOptions.map((option) => (
              <div key={option.name} className="flex flex-col items-center gap-2">
                <Button
                  variant="outline"
                  className="w-16 h-16 rounded-full bg-gray-100 hover:bg-gray-200 border-none flex items-center justify-center p-0"
                  onClick={option.action}
                  aria-label={`Share via ${option.name}`}
                >
                  {option.icon}
                </Button>
                <span className="text-xs font-medium text-gray-700">{option.name}</span>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareDialog;
