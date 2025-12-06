
'use client';

import { useState, useTransition } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ImageGrid from '@/components/image-grid';
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';
import { Skeleton } from '@/components/ui/skeleton';

const forYouImages: ImagePlaceholder[] = [
    { id: 'ai-1', description: 'AI image', imageUrl: 'https://picsum.photos/seed/ai1/500/750', width: 500, height: 750, imageHint: 'abstract color' },
    { id: 'ai-2', description: 'AI image', imageUrl: 'https://picsum.photos/seed/ai2/500/300', width: 500, height: 300, imageHint: 'minimalist architecture' },
    { id: 'ai-3', description: 'AI image', imageUrl: 'https://picsum.photos/seed/ai3/500/500', width: 500, height: 500, imageHint: 'portrait woman' },
    { id: 'ai-4', description: 'AI image', imageUrl: 'https://picsum.photos/seed/ai4/500/800', width: 500, height: 800, imageHint: 'forest path' },
    { id: 'ai-5', description: 'AI image', imageUrl: 'https://picsum.photos/seed/ai5/500/400', width: 500, height: 400, imageHint: 'ocean wave' },
    { id: 'ai-6', description: 'AI image', imageUrl: 'https://picsum.photos/seed/ai6/500/650', width: 500, height: 650, imageHint: 'cityscape building' },
];

function ImageGridSkeleton() {
    return (
        <div className="p-4 sm:p-6 md:p-8">
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                    <Skeleton key={i} className="h-64 mb-4 rounded-lg" style={{ height: `${Math.floor(Math.random() * (400 - 200 + 1)) + 200}px` }} />
                ))}
            </div>
        </div>
    );
}

export default function HomePage() {
  const [isPending, startTransition] = useTransition();
  const [recommendedImagesResult, setRecommendedImagesResult] = useState<ImagePlaceholder[]>([]);
  
  const handleTabChange = (value: string) => {
    if (value === 'foryou' && recommendedImagesResult.length === 0) {
      startTransition(() => {
        // Simulate network delay for fetching AI-powered recommendations
        setTimeout(() => {
          setRecommendedImagesResult(forYouImages);
        }, 1200);
      });
    }
  };

  return (
    <div>
      <Tabs defaultValue="all" onValueChange={handleTabChange} className="w-full">
        <div className="flex justify-center py-4 border-b">
            <TabsList className="bg-transparent p-0">
              <TabsTrigger value="all" className="text-base data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">All</TabsTrigger>
              <TabsTrigger value="foryou" className="text-base data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none">For You</TabsTrigger>
            </TabsList>
        </div>
        <TabsContent value="all" className="mt-0">
          <ImageGrid images={PlaceHolderImages} />
        </TabsContent>
        <TabsContent value="foryou" className="mt-0">
          {isPending || recommendedImagesResult.length === 0 ? <ImageGridSkeleton /> : <ImageGrid images={recommendedImagesResult} />}
        </TabsContent>
      </Tabs>
    </div>
  );
}
