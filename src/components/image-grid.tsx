import type { ImagePlaceholder } from '@/lib/placeholder-images';
import ImageCard from './image-card';

interface ImageGridProps {
  images: ImagePlaceholder[];
}

export default function ImageGrid({ images }: ImageGridProps) {
  return (
    <div className="p-4 sm:p-6 md:p-8">
      <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4 space-y-4">
        {images.map((image) => (
          <ImageCard key={image.id} image={image} />
        ))}
      </div>
    </div>
  );
}
