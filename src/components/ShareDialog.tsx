
'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Copy, Twitter } from 'lucide-react';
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

// Inline SVGs for social icons not in lucide-react
const WhatsAppIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M16.75 13.96c.25.13.41.2.52.32.11.12.15.31.15.58s-.1.52-.29.7c-.19.19-.51.37-1.16.54-.65.17-1.39.26-2.23.26-.92 0-1.78-.14-2.58-.42s-1.52-.69-2.18-1.22c-.66-.53-1.22-1.19-1.69-1.97-.47-.78-.7-1.64-.7-2.58 0-1.4.45-2.67 1.34-3.79.9-1.12 2.06-1.68 3.5-1.68.21 0 .42.02.63.06.21.04.42.09.61.16.2.07.38.15.55.24.17.09.32.18.44.28l.12.11c.06.05.11.1.15.15.04.05.07.1.09.15s.04.09.06.14a.2.2 0 0 1 .02.16c0 .08-.03.16-.08.23-.05.07-.13.14-.23.2l-.18.12c-.08.05-.17.1-.28.16-.11.06-.23.1-.37.15-.14.05-.28.08-.44.1-.16.02-.32.03-.5.03-.6.01-1.13-.16-1.58-.51-.45-.35-.76-.8-.91-1.32-.07-.22-.11-.45-.11-.69 0-.21.04-.41.12-.59.08-.18.2-.35.35-.5.15-.15.33-.27.53-.36.2-.09.43-.14.67-.14.21 0 .42.02.61.06.2.04.38.1.54.18.16.08.3.18.4.29.1.11.19.24.24.38.05.14.08.29.08.43s-.03.29-.08.43a1.6 1.6 0 0 1-.24.38c-.1.11-.22.2-.36.27-.14.07-.29.12-.45.15-.16.03-.33.04-.51.04-.25 0-.48-.04-.69-.11-.21-.07-.4-.18-.54-.33-.14-.15-.24-.31-.29-.49-.05-.18-.08-.36-.08-.55v-.02h1.59c.08 0 .16.01.24.03.08.02.15.04.21.08.06.04.1.08.13.14.03.06.04.12.04.19.01.12-.01.24-.05.37s-.11.25-.2.36c-.09.11-.2.2-.33.28-.13.08-.28.14-.45.18z"></path>
  </svg>
);

const FacebookIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);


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
      icon: <Twitter size={24} fill="currentColor" />,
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
                  className="w-16 h-16 rounded-full bg-gray-100 hover:bg-gray-200 border-none flex items-center justify-center"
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
