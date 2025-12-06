
'use client';

import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowDownToLine, Heart, Send, X } from 'lucide-react';
import type { ImagePlaceholder } from '@/lib/placeholder-images';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface ImageDetailModalProps {
  image: ImagePlaceholder;
  isOpen: boolean;
  onClose: () => void;
}

export default function ImageDetailModal({ image, isOpen, onClose }: ImageDetailModalProps) {
  if (!isOpen || !image) return null;
  
  const randomUserId = (image as any).ownerId || `user_${Math.floor(Math.random() * 100)}`;
  const randomUserName = `User ${Math.floor(Math.random() * 100)}`;
  const displayDescription = image.description || (image as any).title || 'Untitled';
  const tags = (image as any).tags || [];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl w-full p-0 !gap-0">
        <div className="grid md:grid-cols-2">
            <div className="relative flex items-center justify-center bg-black/90">
                <Image
                src={image.imageUrl}
                alt={displayDescription}
                width={image.width}
                height={image.height}
                className="max-h-[90vh] w-auto h-auto object-contain"
                />
                 <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-white hover:bg-black/50 hover:text-white md:hidden" onClick={onClose}>
                    <X className="h-6 w-6" />
                </Button>
            </div>
            <div className="flex flex-col p-6 bg-card relative">
                <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-muted-foreground hover:bg-accent hover:text-foreground hidden md:inline-flex" onClick={onClose}>
                    <X className="h-6 w-6" />
                </Button>
                <div className="flex items-center justify-between mb-4">
                     <Link href={`/profile/${randomUserId}`} className="flex items-center gap-3 group">
                        <Avatar className="h-10 w-10">
                        <AvatarImage src={`https://i.pravatar.cc/40?u=${randomUserId}`} />
                        <AvatarFallback>U</AvatarFallback>
                        </Avatar>
                        <span className="font-semibold group-hover:underline">{randomUserName}</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" className="text-rose-500 border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-600">
                            <Heart className="mr-2 h-4 w-4" /> Like
                        </Button>
                        <Button variant="default">
                            Save
                        </Button>
                    </div>
                </div>

                <div className="space-y-4 flex-grow">
                    <h1 className="text-2xl font-bold leading-tight tracking-tighter">{displayDescription}</h1>
                    {(image as any).description && <p className="text-muted-foreground">{(image as any).description}</p>}
                    
                    {tags && tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {tags.map((tag: string) => (
                                <Badge key={tag} variant="secondary">{tag}</Badge>
                            ))}
                        </div>
                    )}
                </div>

                <div className="mt-6 flex items-center gap-2">
                     <Button variant="outline" size="icon">
                        <Send className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" className="flex-grow">Download</Button>
                </div>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
