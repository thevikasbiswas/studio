
'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { UploadCloud, Eye, Heart, Send, ArrowDownToLine, Search, Image, Video } from 'lucide-react';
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


const StatCard = ({ icon, label, value, children = null, iconClassName = '' }) => (
    <div className="bg-gray-50 p-3 rounded-lg flex flex-col justify-between border border-gray-200">
        <div>
            <div className="flex items-center gap-2 mb-1">
                <div className={`flex-shrink-0 ${iconClassName}`}>{icon}</div>
                <div className="flex-grow">
                  <span className="text-xs font-medium text-gray-600">{label}</span>
                </div>
            </div>
            <span className="font-bold text-2xl">{formatNumber(value)}</span>
        </div>
        {children && <div className="pt-1.5 mt-1.5 border-t border-gray-200">{children}</div>}
    </div>
);

const BigStatCard = ({ icon, label, value, iconClassName = '', iconContainerClassName = '' }) => (
     <div className="bg-gray-50 p-4 rounded-lg flex items-center gap-4 border border-gray-200 h-full">
        <div className={`p-2 rounded-full flex-shrink-0 ${iconContainerClassName}`}>
            <div className={iconClassName}>{icon}</div>
        </div>
        <div className="flex flex-col">
            <span className="text-sm text-gray-500">{label}</span>
            <span className="font-bold text-3xl">{formatNumber(value)}</span>
        </div>
    </div>
);


const QuickViewDialog: React.FC<QuickViewDialogProps> = ({ isOpen, onOpenChange }) => {
  const [stats, setStats] = useState({
    totalUploads: 0,
    totalViews: 0,
    totalLikes: 0,
    totalShares: 0,
    totalDownloads: 0,
    imageDownloads: 0,
    videoDownloads: 0,
    totalSearches: 0,
  });

  useEffect(() => {
    if (isOpen) {
      try {
        const allPins: any[] = JSON.parse(localStorage.getItem('userPins') || '[]');

        const calculatedStats = allPins.reduce((acc, pin) => {
          acc.totalUploads++;
          acc.totalViews += pin.viewCount || 0;
          acc.totalLikes += pin.likes || 0;
          acc.totalShares += pin.shares || 0;

          const downloads = pin.downloads || 0;
          acc.totalDownloads += downloads;

          if (pin.mediaType === 'image') {
            acc.imageDownloads += downloads;
          } else if (pin.mediaType === 'video') {
            acc.videoDownloads += downloads;
          }

          return acc;
        }, {
          totalUploads: 0,
          totalViews: 0,
          totalLikes: 0,
          totalShares: 0,
          totalDownloads: 0,
          imageDownloads: 0,
          videoDownloads: 0,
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
          totalSearches,
        });

      } catch (error) {
        console.error("Failed to calculate statistics:", error);
      }
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg grid-rows-[auto,1fr,auto] p-0 max-h-[90vh]">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-xl font-bold">Overview</DialogTitle>
          <DialogDescription>
            A high-level overview of site engagement.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-full">
            <div className="space-y-6 px-6 pb-6">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <BigStatCard 
                        icon={<UploadCloud size={24} />} 
                        label="Total Uploads" 
                        value={stats.totalUploads}
                        iconClassName="text-blue-500"
                        iconContainerClassName="bg-blue-100"
                    />
                    <BigStatCard 
                        icon={<Eye size={24} />} 
                        label="Total Views" 
                        value={stats.totalViews}
                        iconClassName="text-green-500" 
                        iconContainerClassName="bg-green-100"
                    />
                </div>
                
                <Separator />
                
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">Engagement Metrics</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-2 gap-3">
                      <StatCard icon={<Search size={16} />} label="Searches" value={stats.totalSearches} iconClassName="text-purple-500" />
                      <StatCard icon={<Heart size={16} />} label="Likes" value={stats.totalLikes} iconClassName="text-red-500" />
                      <StatCard icon={<Send size={16} />} label="Shares" value={stats.totalShares} iconClassName="text-indigo-500" />
                      <StatCard icon={<ArrowDownToLine size={16} />} label="Downloads" value={stats.totalDownloads} iconClassName="text-teal-500">
                        <div className="flex items-center justify-end gap-x-3 text-xs text-gray-500 font-medium">
                            <div className="flex items-center gap-1">
                                <Image size={12} className="text-orange-500" />
                                <span>{formatNumber(stats.imageDownloads)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                                <Video size={12} className="text-cyan-500" />
                                <span>{formatNumber(stats.videoDownloads)}</span>
                            </div>
                        </div>
                      </StatCard>
                  </div>
                </div>

            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default QuickViewDialog;
