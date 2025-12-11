
'use client';

import React, from 'react';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { Heart, MessageCircle, Send, MoreHorizontal, ChevronDown, ArrowLeft } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { useUser } from '@/firebase';
import LoginModal from '@/components/LoginModal';
import { Button } from '@/components/ui/button';
import { slugify } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PinCard } from '@/components/PinCard';
import VerticalAdCard from '@/components/VerticalAdCard';

// Define the structure of a Pin
interface Pin {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  mediaType: 'image' | 'video';
  uploaderId?: string;
  viewCount?: number;
  likes?: number;
  downloads?: number;
  shares?: number;
}

interface Uploader {
  name: string;
  avatar: string;
}

function getAllPins(): Pin[] {
  if (typeof window !== 'undefined') {
    try {
      const pins = JSON.parse(localStorage.getItem('userPins') || '[]');
      return pins.map(pin => ({
          ...pin,
          slug: pin.slug || slugify(pin.title),
          viewCount: pin.viewCount || 0,
          likes: pin.likes || 0,
          downloads: pin.downloads || 0,
          shares: pin.shares || 0,
      }));
    } catch (error) {
      console.error("Failed to parse user pins from localStorage", error);
    }
  }
  return [];
}

function getPin(slug: string): Pin | undefined {
  const allPins = getAllPins();
  return allPins.find((pin) => pin.slug === slug);
}

function getUploaderInfo(uploaderId: string): Uploader {
    if (uploaderId === 'superadmin') {
      return { name: 'Utkarsh Dubey', avatar: 'https://picsum.photos/seed/1/32/32' };
    }
    try {
        const managers = JSON.parse(localStorage.getItem('managerPasswords') || '[]');
        const manager = managers.find(m => m.id === uploaderId);
        if (manager) {
            return { name: manager.name, avatar: `https://picsum.photos/seed/${manager.id}/32/32` };
        }
    } catch (error) {
        console.error("Failed to get uploader info:", error);
    }
    return { name: 'Anonymous', avatar: 'https://picsum.photos/seed/default/32/32' };
}


export function DownloadPageMain({ slug }: { slug: string }) {
  const [pin, setPin] = React.useState<Pin | null>(null);
  const [relatedPins, setRelatedPins] = React.useState<Pin[]>([]);
  const [uploader, setUploader] = React.useState<Uploader | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isLiked, setIsLiked] = React.useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = React.useState(false);
  const { toast } = useToast();
  const hasIncrementedView = React.useRef(false);
  const router = useRouter();

  React.useEffect(() => {
    if (slug) {
        const foundPin = getPin(slug);
        
        if (foundPin) {
            if (!hasIncrementedView.current) {
                const allPins = getAllPins();
                const pinIndex = allPins.findIndex(p => p.id === foundPin.id);

                if (pinIndex !== -1) {
                    foundPin.viewCount = (foundPin.viewCount || 0) + 1;
                    allPins[pinIndex] = foundPin;
                    localStorage.setItem('userPins', JSON.stringify(allPins));
                }
                hasIncrementedView.current = true;
            }
            
            setPin(foundPin);

            // Fetch related pins
            const allPins = getAllPins();
            const related = allPins.filter(p => 
                p.id !== foundPin.id &&
                p.tags.some(tag => foundPin.tags.includes(tag))
            );
            setRelatedPins(related.slice(0, 20)); // Limit to 20 related pins

            if(foundPin.uploaderId) {
                setUploader(getUploaderInfo(foundPin.uploaderId));
            }

            const currentSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
            document.title = `${foundPin.title} | ${currentSettings.name || ''}`;

            const likedPins = JSON.parse(localStorage.getItem('likedPins') || '{}');
            if (likedPins[foundPin.id]) {
                setIsLiked(true);
            }
        }
        setLoading(false);
    }
  }, [slug]);


  const updatePinInStorage = (pinId: string, updates: Partial<Pin>) => {
    const allPins = getAllPins();
    const pinIndex = allPins.findIndex(p => p.id === pinId);
    if (pinIndex !== -1) {
      allPins[pinIndex] = { ...allPins[pinIndex], ...updates };
      localStorage.setItem('userPins', JSON.stringify(allPins));
      return allPins[pinIndex];
    }
    return null;
  };
  
  const handleLikeClick = () => {
    if (!pin) return;
    const likedPins = JSON.parse(localStorage.getItem('likedPins') || '{}');
    let newLikes = pin.likes || 0;

    if (isLiked) {
        newLikes = Math.max(0, newLikes - 1);
        delete likedPins[pin.id];
    } else {
        newLikes += 1;
        likedPins[pin.id] = true;
    }
    
    setIsLiked(!isLiked);
    localStorage.setItem('likedPins', JSON.stringify(likedPins));
    
    const updatedPin = updatePinInStorage(pin.id, { likes: newLikes });
    if(updatedPin) setPin(updatedPin);
  };
  
  if (loading) {
    return (
       <main className="w-full flex-1 p-4 md:p-8 flex items-center justify-center">
          <div className="w-full max-w-4xl mx-auto bg-gray-100 animate-pulse rounded-3xl h-[80vh]"></div>
      </main>
    );
  }

  if (!pin) {
    notFound();
  }
  
  const MediaElement = () => {
      const commonClasses = "absolute inset-0 w-full h-full";
      
      const media = pin.mediaType === 'video' ? (
          <video 
              src={pin.imageUrl} 
              className="w-full h-full object-contain"
              controls autoPlay loop muted playsInline
          />
      ) : (
          <img 
              src={pin.imageUrl} 
              alt={pin.title}
              className="w-full h-full object-contain"
          />
      );

      return (
          <div className="relative w-full h-full overflow-hidden rounded-l-3xl">
              {/* Background blurred image */}
              <div
                  className={`${commonClasses} bg-cover bg-center blur-2xl scale-110`}
                  style={{ backgroundImage: `url(${pin.imageUrl})` }}
              ></div>
              {/* Brownish tint overlay */}
              <div className={`${commonClasses} bg-amber-900/10`}></div>
              {/* Actual media content */}
              <div className={`${commonClasses} flex items-center justify-center`}>
                  {media}
              </div>
          </div>
      );
  };

  return (
    <>
      <LoginModal isOpen={isLoginModalOpen} onOpenChange={setLoginModalOpen} />
      <main className="w-full flex-1 bg-white">
        <div className="container mx-auto px-4">
            <div className="fixed top-20 left-4 z-50 hidden md:block">
              <Button onClick={() => router.back()} variant="ghost" size="icon" className="bg-white/80 hover:bg-white rounded-full h-12 w-12 shadow-md">
                <ArrowLeft size={24} />
              </Button>
            </div>
            <div className="flex flex-row items-start justify-center gap-8">
                <div className="flex-grow w-full lg:max-w-4xl">
                    <div className="w-full bg-white shadow-2xl rounded-3xl overflow-hidden">
                        <div className="grid grid-cols-1 md:grid-cols-2 min-h-[85vh]">
                            <div className="bg-black flex items-center justify-center">
                                <MediaElement />
                            </div>
                            <div className="p-8 flex flex-col">
                                <div className="flex items-center justify-between gap-4 mb-6">
                                    <div className="flex items-center gap-2 text-gray-700">
                                        <button onClick={handleLikeClick} className="p-2 rounded-full hover:bg-gray-100 flex items-center gap-2" aria-label="Like">
                                            <Heart size={24} className={`${isLiked ? 'text-red-500 fill-red-500' : 'text-gray-700'}`} />
                                            <span className="font-semibold text-sm">{pin.likes || 0}</span>
                                        </button>
                                        <button className="p-2 rounded-full hover:bg-gray-100" aria-label="Comment">
                                            <MessageCircle size={24} />
                                        </button>
                                        <button className="p-2 rounded-full hover:bg-gray-100" aria-label="Share">
                                            <Send size={24} />
                                        </button>
                                        <button className="p-2 rounded-full hover:bg-gray-100" aria-label="More options">
                                            <MoreHorizontal size={24} />
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="outline" className="rounded-full px-4 py-2 font-bold flex items-center gap-2">
                                                    <span>Profile</span>
                                                    <ChevronDown size={16} />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem>View Profile</DropdownMenuItem>
                                                <DropdownMenuItem>Settings</DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <Button className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-full px-4 py-2">
                                            Save
                                        </Button>
                                    </div>
                                </div>
                                <div className="flex-grow">
                                    {uploader && (
                                        <div className="flex items-center gap-3 mb-6">
                                            <img src={uploader.avatar} alt={uploader.name} className="w-10 h-10 rounded-full object-cover" />
                                            <div>
                                                <p className="font-semibold">{uploader.name}</p>
                                            </div>
                                        </div>
                                    )}
                                    <h1 className="text-3xl font-bold mb-2 break-words">{pin.title}</h1>
                                    <p className="text-gray-600 mb-6">{pin.description}</p>
                                </div>
                                <div className="mt-auto">
                                    <h3 className="font-semibold mb-2">No comments yet</h3>
                                    <div className="flex items-center gap-2">
                                        <img src="https://picsum.photos/seed/currentUser/32/32" alt="Current user" className="w-8 h-8 rounded-full" />
                                        <input
                                            type="text"
                                            placeholder="Add a comment to start the conversation"
                                            className="flex-grow bg-gray-100 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <aside className="w-[300px] flex-shrink-0 hidden lg:block">
                    <div className="sticky top-24">
                        <VerticalAdCard />
                    </div>
                </aside>
            </div>
        </div>

        {relatedPins.length > 0 && (
            <div className="container mx-auto px-4 py-8">
                <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
                    {relatedPins.map((relatedPin) => (
                        <div key={relatedPin.id} className="mb-4 break-inside-avoid">
                            <PinCard pin={relatedPin} />
                        </div>
                    ))}
                </div>
            </div>
        )}
      </main>
    </>
  );
}
