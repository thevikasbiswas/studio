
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
    <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAACXBIWXMAAAsTAAALEwEAmpwYAAAD3UlEQVR4nO2ZeajOWRjHP/YtXMu9psHNck2SspQla+Nm/lBK8YfMHxqhMcLYSSMy5s4gTZNi3GRqRijxByV/oaFkkiwxY0ZT9sG13WyvuUxnem79ejy/9T0vyvutU2+9z/M9zzm/82znQBFFFOEDDYEhwDJgD3AOuAc8B3Ly+zywF1gBDAca8Q7gQ2AtcAV4lXJcB9YD5W/D8PbAJuBZBsP1yAFbgdI3Zfwk4LYHw/Vwx+zTQhruzuwPEQbUAruAmcBg2dEmMtzvQcB0YAfwMIKnWnS8opk4oDXhX2J0qxR8LYDPgN9DOA+m5Ivdect4F2GWA03z4G4MLACehCzCy5f43iB3PjACf+gLXDLmcc6dFyYALxXpBaAb/lEKnDIWMSUrYVvgprHz3SkcSo0vUQN0zEK20Tjzowy5CqDSYxzva/jElrQkZQaJy7gaS4G6QGb1FTkWGpvXNQ3BSkVwR45UEGMN/5jhaQFNgD8U97qkyg0ktgeV5xtyRwyHO40/TFPc16RojEU/pfjE2H0Xv1+EJKFhnhbQEnikuIcmUfxSKe0zZD6IKAXyjt0B7FTcrlyPxc9KaW5Idn4asoA5+MNMxe16jVicVEqjQ+R+NYw/4LlRGaL4zyRR0s1JWMMx1VhAZ/yizIiGsbivlEpC5BpL1InLFflWwa8CwzVQsbirlDpEyLqo8G9A9oXnIq+5ssX5XSx0DugZI/+Nkr8FfOTHfnS0+yeJ0gmlNCZG3jntISPpDAyR7w+sStjMD8+SKKuV0uIEOu2M1P9UQmojtaNXA838dqB3BO9sxela1lh8bnRGSeCKrctGZDoLTJZq9Zjxf50kLHfeNXQnuCiJIb2VUi7GkfU90W8RWTpqdFFcbYyKeEBCO/7ftbTHKFjDbDYq1ahRI0VkVElz2ZAJxTLD+51hafAxcDzhAqqUbltJWkGZ1Wkmd075QBF8RTaMlAKvxjA8J8lPlx9VSu4x0CntxGuM+J4PmspiXBf3rfQY3UO+XE7NvSHLhPoM7qfw6GZcW940+pFEOKCI5lFYVBi5xAWC8Vk/d60i60PhUBniI99lJRxtlAb1KJdb5M1ynt09Z1a0k2bdak93J+2BLXytyC7KrbL1kHFDFtI+peEut1i7Xl8y5HPn+lpBl2TkpKhbAnwC9JIbNWdsDykK54tvhT2MvJQIlXnn63cnWOO/qXENGIcHTIyZyNUnR4FtxrVHllEru94aT9iiJqiRHLBE7nyCZ7NEyo5zGQx3jxsrsl7cRuEw8AswSy5ak55H14V9AfwoNdCf0p66t6+/xa9+kh6hkCG5iCLeK/wHi1djGr35xy0AAAAASUVORK5CYII=" alt="whatsapp--v1" width="24" height="24" />
);


const FacebookIcon = () => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="28" 
        height="28" 
        viewBox="0 0 24 24" 
        fill="currentColor">
        <path d="M15.12,5.32H17V2.14A26.11,26.11,0,0,0,14.26,2C11.54,2,9.68,3.66,9.68,6.7V9.5H6.5v3.89H9.68V22h3.89V13.39h3.32l.52-3.89H13.57V7.06c0-1.11.31-1.87,1.9-1.87Z"></path>
    </svg>
);


const XIcon = () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 16 16"
      fill="currentColor"
    >
        <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865l8.875 11.633Z"></path>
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
