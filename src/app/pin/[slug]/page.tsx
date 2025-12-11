
'use client';

import React, { useState, useEffect } from 'react';
import { notFound, useParams } from 'next/navigation';
import { Heart, MessageCircle, Send, MoreHorizontal, ChevronDown } from 'lucide-react';
import { PinCard } from '@/components/PinCard';
import { slugify } from '@/lib/utils';
import { PageHeader } from '@/app/page';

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
  if (typeof window === 'undefined') return [];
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
    return [];
  }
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

function PinPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [pin, setPin] = useState<Pin | null | undefined>(undefined);
  const [relatedPins, setRelatedPins] = useState<Pin[]>([]);
  const [uploader, setUploader] = useState<Uploader | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const hasIncrementedView = React.useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !slug) return;
    
    window.scrollTo(0, 0);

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

        const allPins = getAllPins();
        const related = allPins.filter(p => 
            p.id !== foundPin.id &&
            p.tags.some(tag => foundPin.tags.includes(tag))
        );
        setRelatedPins(related); 

        if(foundPin.uploaderId) {
            setUploader(getUploaderInfo(foundPin.uploaderId));
        }

        const currentSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
        document.title = `${foundPin.title} | ${currentSettings.name || ''}`;

        const likedPins = JSON.parse(localStorage.getItem('likedPins') || '{}');
        if (likedPins[foundPin.id]) {
            setIsLiked(true);
        }
    } else {
        setPin(null); // Explicitly set to null if not found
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

  if (pin === undefined) {
    return (
      <main className="w-full flex-1 p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
            <div role="status">
                <svg aria-hidden="true" className="inline w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-primary" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                    <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0492C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                </svg>
                <span className="sr-only">Loading...</span>
            </div>
        </div>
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
    <div className="min-h-screen bg-white flex flex-col">
      <PageHeader initialQuery="" />
      <main className="w-full flex-1 bg-white px-4 md:px-8">
        <div className="container mx-auto">
          <div>
            <div className="md:float-left md:mr-8 md:mb-8 clear-left max-w-4xl">
              <div className="mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden">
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
                                  {/* Other buttons can be re-enabled as needed */}
                              </div>
                              {/* Dropdown and Save button can be re-enabled */}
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

            {relatedPins.length > 0 && (
                <div className="w-full">
                    <div className="columns-2 gap-4">
                        {relatedPins.map((relatedPin) => (
                            <div key={relatedPin.id} className="mb-4 break-inside-avoid">
                                <PinCard pin={relatedPin} />
                            </div>
                        ))}
                    </div>
                </div>
            )}
          </div>
          <div className="clear-both"></div>
        </div>
      </main>
    </div>
  );
}

export default PinPage;

    