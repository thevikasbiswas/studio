import Image from 'next/image';
import type { ImagePlaceholder } from '@/lib/placeholder-images';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ArrowDownToLine, Heart } from 'lucide-react';
import Link from 'next/link';

interface ImageCardProps {
  image: ImagePlaceholder;
  onImageClick: (image: ImagePlaceholder) => void;
}

export default function ImageCard({ image, onImageClick }: ImageCardProps) {
  const randomUserId = `user_${Math.floor(Math.random() * 100)}`;
  const randomUserName = `User ${Math.floor(Math.random() * 100)}`;

  // The component expects a description, but our Firestore data might just have a title.
  // We'll use the description if available, otherwise fall back to the title.
  const displayDescription = image.description || (image as any).title || 'Untitled';


  return (
    <div className="mb-4 break-inside-avoid rounded-lg overflow-hidden group relative shadow-md hover:shadow-xl transition-shadow duration-300" onClick={() => onImageClick(image)}>
       <Image
          src={image.imageUrl}
          alt={displayDescription}
          width={image.width}
          height={image.height}
          className="w-full h-auto"
          data-ai-hint={image.imageHint}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4 cursor-pointer">
        <div className="flex justify-end">
          <Button size="icon" variant="secondary" className="bg-white/80 hover:bg-white text-rose-500" onClick={(e) => e.stopPropagation()}>
            <Heart className="w-5 h-5" />
          </Button>
        </div>
        <div className="flex items-center justify-between">
          <Link href={`/profile/${randomUserId}`} className="flex items-center gap-2 group/avatar" onClick={(e) => e.stopPropagation()}>
            <Avatar className="h-8 w-8 border-2 border-white">
              <AvatarImage src={`https://i.pravatar.cc/40?u=${image.id}`} />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <span className="text-white text-sm font-medium group-hover/avatar:underline">{randomUserName}</span>
          </Link>
          <Button size="icon" variant="secondary" className="bg-white/80 hover:bg-white" onClick={(e) => e.stopPropagation()}>
            <ArrowDownToLine className="w-5 h-5 text-gray-700" />
          </Button>
        </div>
      </div>
    </div>
  );
}
