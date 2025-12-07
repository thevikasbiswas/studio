
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Download, MoreHorizontal, Search, Heart, Send, Bookmark, Eye } from 'lucide-react';
import { notFound, useParams, useRouter } from 'next/navigation';
import MOCK_PINS_DATA from '@/lib/pins.json';
import { PinCard } from '@/components/PinCard';
import { useToast } from '@/components/ui/use-toast';


// Define the structure of a Pin
interface Pin {
  id: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  mediaType: 'image' | 'video';
}

function getAllPins(): Pin[] {
  let allPins: Pin[] = [...MOCK_PINS_DATA];
  
  if (typeof window !== 'undefined') {
    try {
      const userPins: Pin[] = JSON.parse(localStorage.getItem('userPins') || '[]');
      allPins = [...userPins, ...allPins];
    } catch (error) {
      console.error("Failed to parse user pins from localStorage", error);
    }
  }
  
  const uniquePins: Pin[] = [];
  const seenIds = new Set<string>();
  for (const pin of allPins) {
      const originalId = pin.id.split('-')[0];
      if (!seenIds.has(originalId)) {
          uniquePins.push(pin);
          seenIds.add(originalId);
      }
  }
  return uniquePins;
}


function getPin(id: string, allPins: Pin[]): Pin | undefined {
  const pinId = id.split('-')[0];
  return allPins.find((pin) => pin.id.split('-')[0] === pinId);
}

// The Pin Detail Page Component
export default function PinPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [pin, setPin] = useState<Pin | null>(null);
  const [relatedPins, setRelatedPins] = useState<Pin[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [shareCount, setShareCount] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [viewCount, setViewCount] = useState(0);
  const { toast } = useToast();


  useEffect(() => {
    if (id) {
      const allPins = getAllPins();
      const foundPin = getPin(id, allPins);

      if (foundPin) {
        setPin(foundPin);

        // Get view count from localStorage
        try {
            const counts = JSON.parse(localStorage.getItem('pinViewCounts') || '{}');
            setViewCount(counts[foundPin.id.split('-')[0]] || 0);
        } catch (error) {
            console.error('Failed to read view counts from localStorage', error);
        }

        // Find related pins
        const related = allPins.filter(p => {
          if (p.id.split('-')[0] === foundPin.id.split('-')[0]) return false;
          // Simple tag-based relation
          return p.tags.some(tag => foundPin.tags.includes(tag));
        });
        setRelatedPins(related.slice(0, 10)); // Limit related pins for performance

      }
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (pin) {
      document.title = `${pin.title} | Pindown.ai`;
      // Set random counts on client side to avoid hydration mismatch
      setLikeCount(Math.floor(Math.random() * 5000) + 100);
      setShareCount(Math.floor(Math.random() * 1000) + 50);
    }
  }, [pin]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLikeClick = () => {
    if (isLiked) {
      setLikeCount(likeCount - 1);
    } else {
      setLikeCount(likeCount + 1);
    }
    setIsLiked(!isLiked);
  };

  const handleShareClick = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      toast({
        title: "Copied!",
        description: "Link copied to clipboard.",
      });
    }).catch(err => {
      console.error('Failed to copy: ', err);
      toast({
        variant: "destructive",
        title: "Oops!",
        description: "Failed to copy link.",
      });
    });
  };

  const handleSaveClick = () => {
    setIsSaved(!isSaved);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!pin) return;

    const fileExtension = pin.mediaType === 'video' ? '.mp4' : '.jpg';
    const filename = `${pin.title.replace(/\s+/g, '_')}${fileExtension}`;

    const link = document.createElement('a');
    link.href = pin.imageUrl;
    link.download = filename; 
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-red-600"></div>
      </div>
    );
  }

  if (!pin) {
    notFound();
  }

  const MediaElement = () => {
    if (pin.mediaType === 'video') {
      return (
        <video 
          src={pin.imageUrl} 
          className="w-full h-full object-contain md:rounded-l-3xl" 
          controls 
          autoPlay
          loop 
          muted
          playsInline
        />
      );
    }
    return (
      <img 
        src={pin.imageUrl} 
        alt={pin.title}
        className="w-full h-full object-contain md:rounded-l-3xl"
      />
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-40 bg-white p-4 w-full border-b">
        <div className="flex items-center gap-4 w-full max-w-7xl mx-auto">
          <Link href="/" passHref>
            <div className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
              <img 
                src="https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"
                alt="Pindown Logo" 
                className="h-12 w-auto object-contain"
                onError={(e: any) => {
                  e.target.onerror = null; 
                  e.target.src = "https://placehold.co/100x48/F87171/FFFFFF?text=Pindown"
                }}
              />
            </div>
          </Link>

          <form onSubmit={handleSearchSubmit} className="flex-1">
            <div className="flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-full flex items-center px-4 gap-3">
              <Search className="text-gray-500" size={20} />
              <input 
                type="text" 
                placeholder="Search" 
                className="bg-transparent border-none outline-none w-full text-base placeholder-gray-500 font-normal"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </form>
        </div>
      </header>

      <main className="w-full">
        <div className="w-full max-w-6xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden mt-8 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Media Side */}
            <div className="bg-black flex items-center justify-center max-h-[85vh] md:rounded-l-3xl">
              <MediaElement />
            </div>

            {/* Content Side */}
            <div className="p-8 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded-full"><MoreHorizontal size={20} /></button>
                  </div>
                  <button onClick={handleDownload} className="bg-red-600 text-white font-bold py-3 px-5 rounded-full hover:bg-red-700 transition-colors">
                    Download
                  </button>
                </div>
                <h1 className="text-3xl font-bold mb-2 break-words">{pin.title}</h1>
                 <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                  <Eye size={18} />
                  <span>{viewCount.toLocaleString()} views</span>
                </div>
                <p className="text-gray-600 mb-6">{pin.description}</p>
                <div className="flex flex-wrap gap-2">
                  {pin.tags.map((tag) => (
                    <span key={tag} className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="mt-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6 text-gray-700">
                        <div onClick={handleLikeClick} className="flex items-center gap-2 cursor-pointer hover:text-red-600">
                            <Heart size={24} className={`${isLiked ? 'text-red-600 fill-red-600' : 'text-gray-700'}`} />
                            <span className="font-semibold">{likeCount.toLocaleString()}</span>
                        </div>
                        <div onClick={handleShareClick} className="flex items-center gap-2 cursor-pointer hover:text-green-600">
                            <Send size={24} />
                            <span className="font-semibold">{shareCount.toLocaleString()}</span>
                        </div>
                    </div>
                    <div onClick={handleSaveClick} className="flex items-center gap-2 cursor-pointer">
                        <Bookmark size={24} className={`${isSaved ? 'text-blue-600 fill-blue-600' : 'text-gray-700'}`} />
                    </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {relatedPins.length > 0 && (
          <div className="w-full px-4 pt-0 pb-12">
            <h2 className="text-2xl font-bold text-center mb-8">More like this</h2>
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 max-w-7xl mx-auto">
              {relatedPins.map((relatedPin) => (
                <PinCard key={relatedPin.id} pin={relatedPin} />
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
