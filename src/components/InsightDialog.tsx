
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { ScrollArea } from '@/components/ui/scroll-area';
import { Heart, Send, ArrowDownToLine, Eye } from 'lucide-react';

interface Pin {
  id: string;
  slug: string;
  title: string;
  imageUrl: string;
  mediaType: 'image' | 'video';
  viewCount?: number;
  likes?: number;
  shares?: number;
  downloads?: number;
}

interface InsightDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  pins: Pin[];
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
  return num.toString();
};

const InsightDialog: React.FC<InsightDialogProps> = ({ isOpen, onOpenChange, pins }) => {
  const insights = useMemo(() => {
    if (!pins || pins.length === 0) {
      return {
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        totalDownloads: 0,
        mostViewed: [],
        mostLiked: [],
        mostShared: [],
        mostDownloaded: [],
      };
    }
    
    const validPins = pins.filter(p => p.id && p.title);

    const sortedByViews = [...validPins].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0));
    const sortedByLikes = [...validPins].sort((a, b) => (b.likes || 0) - (a.likes || 0));
    const sortedByShares = [...validPins].sort((a, b) => (b.shares || 0) - (a.shares || 0));
    const sortedByDownloads = [...validPins].sort((a, b) => (b.downloads || 0) - (a.downloads || 0));

    const totalViews = validPins.reduce((sum, pin) => sum + (pin.viewCount || 0), 0);
    const totalLikes = validPins.reduce((sum, pin) => sum + (pin.likes || 0), 0);
    const totalShares = validPins.reduce((sum, pin) => sum + (pin.shares || 0), 0);
    const totalDownloads = validPins.reduce((sum, pin) => sum + (pin.downloads || 0), 0);

    return {
      totalViews,
      totalLikes,
      totalShares,
      totalDownloads,
      mostViewed: sortedByViews.slice(0, 50),
      mostLiked: sortedByLikes.slice(0, 50),
      mostShared: sortedByShares.slice(0, 50),
      mostDownloaded: sortedByDownloads.slice(0, 50),
    };
  }, [pins]);

  const StatCard = ({ icon, label, value }) => (
    <div className="flex flex-col items-center justify-center p-4 bg-gray-100 rounded-xl text-center">
      {icon}
      <span className="text-2xl font-bold mt-2">{formatNumber(value)}</span>
      <span className="text-xs text-gray-500 mt-1">{label}</span>
    </div>
  );

  const PinList = ({ pins, metric }: { pins: Pin[], metric: 'viewCount' | 'likes' | 'shares' | 'downloads' }) => (
    <ScrollArea className="h-[400px]">
      <div className="space-y-2 pr-4">
        {pins.map((pin, index) => (
          <Link href={`/download/${pin.slug}`} key={pin.id} target="_blank">
            <div className="flex items-center p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
              <span className="text-lg font-bold w-8 text-gray-500">{index + 1}</span>
              <img src={pin.imageUrl} alt={pin.title} className="w-12 h-12 object-cover rounded-md mx-4" />
              <div className="flex-1 overflow-hidden">
                <p className="font-semibold truncate">{pin.title}</p>
              </div>
              <div className="flex items-center font-bold text-gray-800">
                {metric === 'viewCount' && <Eye size={16} className="mr-2 text-gray-500" />}
                {metric === 'likes' && <Heart size={16} className="mr-2 text-red-500" />}
                {metric === 'shares' && <Send size={16} className="mr-2 text-blue-500" />}
                {metric === 'downloads' && <ArrowDownToLine size={16} className="mr-2 text-green-500" />}
                {formatNumber(pin[metric] || 0)}
              </div>
            </div>
          </Link>
        ))}
        {pins.length === 0 && (
          <div className="text-center py-16 text-gray-500">
            No data available yet.
          </div>
        )}
      </div>
    </ScrollArea>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="text-2xl font-bold">Content Insights</DialogTitle>
          <DialogDescription>
            An overview of your content performance.
          </DialogDescription>
        </DialogHeader>
        <div className="p-6">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="viewed">Most Viewed</TabsTrigger>
              <TabsTrigger value="liked">Most Liked</TabsTrigger>
              <TabsTrigger value="shared">Most Shared</TabsTrigger>
              <TabsTrigger value="downloaded">Most Downloaded</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="pt-6">
              <div className="grid grid-cols-4 gap-4">
                <StatCard icon={<Eye className="h-8 w-8 text-gray-500" />} label="Total Views" value={insights.totalViews} />
                <StatCard icon={<Heart className="h-8 w-8 text-red-500" />} label="Total Likes" value={insights.totalLikes} />
                <StatCard icon={<Send className="h-8 w-8 text-blue-500" />} label="Total Shares" value={insights.totalShares} />
                <StatCard icon={<ArrowDownToLine className="h-8 w-8 text-green-500" />} label="Total Downloads" value={insights.totalDownloads} />
              </div>
            </TabsContent>
            <TabsContent value="viewed" className="pt-4">
              <PinList pins={insights.mostViewed} metric="viewCount" />
            </TabsContent>
            <TabsContent value="liked" className="pt-4">
              <PinList pins={insights.mostLiked} metric="likes" />
            </TabsContent>
            <TabsContent value="shared" className="pt-4">
              <PinList pins={insights.mostShared} metric="shares" />
            </TabsContent>
            <TabsContent value="downloaded" className="pt-4">
              <PinList pins={insights.mostDownloaded} metric="downloads" />
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InsightDialog;
