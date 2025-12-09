
'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UploadCloud, Eye, Heart, Send, ArrowDownToLine, Image, Video, Users } from 'lucide-react';
import { Separator } from './ui/separator';

interface QuickViewDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    const millions = num / 1000000;
    return millions.toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    const thousands = num / 1000;
    return thousands.toFixed(1).replace(/\.0$/, '') + 'k';
  }
  return num.toString();
};


const StatCard = ({ icon, label, value, isBig = false }) => (
    <div className={`p-4 rounded-lg flex ${isBig ? 'flex-col items-start' : 'flex-row items-center'} gap-4`}>
        <div className="text-red-600">{icon}</div>
        <div className="flex flex-col">
            <span className="text-sm text-gray-500">{label}</span>
            <span className={`font-bold ${isBig ? 'text-3xl' : 'text-xl'}`}>{formatNumber(value)}</span>
        </div>
    </div>
);

const QuickViewDialog: React.FC<QuickViewDialogProps> = ({ isOpen, onOpenChange }) => {
  const [stats, setStats] = useState({
    totalUploads: 0,
    imageUploads: 0,
    videoUploads: 0,
    totalViews: 0,
    totalLikes: 0,
    totalShares: 0,
    totalDownloads: 0,
    totalManagers: 0,
  });

  useEffect(() => {
    if (isOpen) {
      try {
        const allPins: any[] = JSON.parse(localStorage.getItem('userPins') || '[]');
        const managerPasswords: any[] = JSON.parse(localStorage.getItem('managerPasswords') || '[]');

        const calculatedStats = allPins.reduce((acc, pin) => {
          acc.totalUploads++;
          if (pin.mediaType === 'image') acc.imageUploads++;
          else if (pin.mediaType === 'video') acc.videoUploads++;
          
          acc.totalViews += pin.viewCount || 0;
          acc.totalLikes += pin.likes || 0;
          acc.totalShares += pin.shares || 0;
          acc.totalDownloads += pin.downloads || 0;

          return acc;
        }, {
          totalUploads: 0,
          imageUploads: 0,
          videoUploads: 0,
          totalViews: 0,
          totalLikes: 0,
          totalShares: 0,
          totalDownloads: 0,
        });

        setStats({
          ...calculatedStats,
          totalManagers: managerPasswords.length,
        });

      } catch (error) {
        console.error("Failed to calculate statistics:", error);
      }
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Quick View</DialogTitle>
          <DialogDescription>
            An overview of all content and engagement on your site.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh] pr-4">
            <div className="space-y-6 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <StatCard icon={<UploadCloud size={36} />} label="Total Uploads" value={stats.totalUploads} isBig={true} />
                    <div className="grid grid-cols-2 gap-4 p-4 rounded-lg">
                        <StatCard icon={<Image size={24} />} label="Images" value={stats.imageUploads} />
                        <StatCard icon={<Video size={24} />} label="Videos" value={stats.videoUploads} />
                        <StatCard icon={<Users size={24} />} label="Managers" value={stats.totalManagers} />
                    </div>
                </div>
                <Separator />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard icon={<Eye size={28} />} label="Total Views" value={stats.totalViews} />
                    <StatCard icon={<Heart size={28} />} label="Total Likes" value={stats.totalLikes} />
                    <StatCard icon={<Send size={28} />} label="Total Shares" value={stats.totalShares} />
                    <StatCard icon={<ArrowDownToLine size={28} />} label="Total Downloads" value={stats.totalDownloads} />
                </div>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default QuickViewDialog;
