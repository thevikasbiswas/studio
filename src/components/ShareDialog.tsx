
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
        fill="currentColor"
    >
        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.38 1.25 4.81L2.01 22l5.34-1.37a9.87 9.87 0 0 0 4.69 1.25h.01c5.46 0 9.91-4.45 9.91-9.91s-4.45-9.91-9.92-9.91zM17.16 15.5c-.28-.14-1.65-.81-1.9-.91s-.44-.14-.62.14-.72.91-.88 1.09s-.32.2-.59.07c-.28-.14-1.17-.43-2.23-1.38s-1.7-1.55-1.9-2.17-.21-.59-.07-.77c.12-.17.28-.44.42-.59s.19-.28.28-.46.05-.38-.02-.52s-.62-1.5-.85-2.05-.45-.46-.62-.47c-.16 0-.35 0-.52 0s-.44.07-.67.35-.91.89-1.11 2.17-.2 2.37.04 2.92.93 1.63 2.11 2.76 2.56 1.76 4.38 2.33c.5.16.92.26 1.26.34.48.11.91.1.91-.07.01-.17.01-1.13-.04-1.27s-.18-.21-.37-.35z"/>
    </svg>
);

const FacebookIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24" 
        fill="currentColor"
    >
        <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-1.5c-.83 0-1.5.67-1.5 1.5V12h3l-.5 3h-2.5v6.8c4.56-.93 8-5.06 8-9.8z"/>
    </svg>
);

const XIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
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
