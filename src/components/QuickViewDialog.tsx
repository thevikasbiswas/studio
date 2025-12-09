
'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { UploadCloud, Eye, Heart, Send, ArrowDownToLine, Image, Video, Users, Search } from 'lucide-react';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';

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


const StatCard = ({ icon, label, value }) => (
    <div className="bg-gray-50 p-4 rounded-lg flex items-center gap-4 border border-gray-200">
        <div className="text-red-600 bg-red-100 p-2 rounded-full flex-shrink-0">{icon}</div>
        <div className="flex flex-col">
            <span className="text-sm text-gray-500 whitespace-nowrap">{label}</span>
            <span className="font-bold text-2xl">{formatNumber(value)}</span>
        </div>
    </div>
);

const BigStatCard = ({ icon, label, value }) => (
     <div className="bg-gray-50 p-6 rounded-xl flex flex-col items-start gap-3 border border-gray-200">
        <div className="text-red-600 bg-red-100 p-3 rounded-full flex-shrink-0">{icon}</div>
        <div className="flex flex-col">
            <span className="text-base text-gray-500">{label}</span>
            <span className="font-bold text-4xl">{formatNumber(value)}</span>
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
    totalSearches: 0,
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

        let totalSearches = 0;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.startsWith('searchHistory_') || key.startsWith('archivedSearch_'))) {
                try {
                    const data = JSON.parse(localStorage.getItem(key) || '[]');
                    totalSearches += data.length;
                } catch (e) {
                    console.error(`Could not parse search data for key ${key}`, e);
                }
            }
        }

        setStats({
          ...calculatedStats,
          totalManagers: managerPasswords.length,
          totalSearches,
        });

      } catch (error) {
        console.error("Failed to calculate statistics:", error);
      }
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl grid-rows-[auto,1fr,auto] p-0 max-h-[90vh]">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-2xl font-bold">Overview</DialogTitle>
          <DialogDescription>
            A high-level overview of all content and engagement on your site.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-full">
            <div className="space-y-6 px-6 pb-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <BigStatCard icon={<UploadCloud size={32} />} label="Total Uploads" value={stats.totalUploads} />
                    <BigStatCard icon={<Eye size={32} />} label="Total Views" value={stats.totalViews} />
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">Engagement Metrics</h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <StatCard icon={<Search size={24} />} label="Total Searches" value={stats.totalSearches} />
                      <StatCard icon={<Heart size={24} />} label="Total Likes" value={stats.totalLikes} />
                      <StatCard icon={<Send size={24} />} label="Total Shares" value={stats.totalShares} />
                      <StatCard icon={<ArrowDownToLine size={24} />} label="Total Downloads" value={stats.totalDownloads} />
                  </div>
                </div>

                <Separator />

                <div>
                   <h3 className="text-sm font-semibold text-gray-500 mb-3 uppercase tracking-wider">Content & Team</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <StatCard icon={<Image size={24} />} label="Images" value={stats.imageUploads} />
                        <StatCard icon={<Video size={24} />} label="Videos" value={stats.videoUploads} />
                        <StatCard icon={<Users size={24} />} label="Managers" value={stats.totalManagers} />
                    </div>
                </div>

            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default QuickViewDialog;
