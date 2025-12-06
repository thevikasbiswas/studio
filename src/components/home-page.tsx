
'use client';

import { useState, useTransition } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ImageGrid from '@/components/image-grid';
import { PlaceHolderImages, type ImagePlaceholder } from '@/lib/placeholder-images';
import { Skeleton } from '@/components/ui/skeleton';
import { recommendImages } from '@/ai/flows/image-recommendations';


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
      startTransition(async () => {
        const result = await recommendImages({ userActivity: "User likes landscapes and modern architecture" });
        if (result.recommendedImages) {
          setRecommendedImagesResult(result.recommendedImages);
        }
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
          {isPending ? <ImageGridSkeleton /> : <ImageGrid images={recommendedImagesResult} />}
        </TabsContent>
      </Tabs>
    </div>
  );
}
