

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Download, Search, Heart, Send, Bookmark, Trash2 } from 'lucide-react';
import { notFound, useParams, useRouter } from 'next/navigation';
import { PinCard } from '@/components/PinCard';
import { useToast } from '@/components/ui/use-toast';
import ShareDialog from '@/components/ShareDialog';
import { useUser } from '@/firebase';
import LoginModal from '@/components/LoginModal';
import { Button } from '@/components/ui/button';
import ConfirmationDialog from '@/components/ConfirmationDialog';


// Define the structure of a Pin
interface Pin {
  id: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  mediaType: 'image' | 'video';
  viewCount?: number;
}

function getAllPins(): Pin[] {
  if (typeof window !== 'undefined') {
    try {
      return JSON.parse(localStorage.getItem('userPins') || '[]');
    } catch (error) {
      console.error("Failed to parse user pins from localStorage", error);
    }
  }
  return [];
}


function getPin(id: string, allPins: Pin[]): Pin | undefined {
  return allPins.find((pin) => pin.id === id);
}

// The Pin Detail Page Component
export default function PinPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { user, isUserLoading } = useUser();

  const [pin, setPin] = useState<Pin | null>(null);
  const [relatedPins, setRelatedPins] = useState<Pin[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [shareCount, setShareCount] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [saveCount, setSaveCount] = useState(0);
  const [isShareModalOpen, setShareModalOpen] = useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const { toast } = useToast();


  useEffect(() => {
    if (id) {
      const allPins = getAllPins();
      const foundPin = getPin(id, allPins);

      if (foundPin) {
        setPin(foundPin);

        // Find related pins
        const related = allPins.filter(p => {
          if (p.id === foundPin.id) return false;
          // Simple tag-based relation
          return p.tags.some(tag => foundPin.tags.includes(tag));
        });
        setRelatedPins(related.slice(0, 10)); // Limit related pins for performance
        
        // Increment view count
        const updatedPins = allPins.map(p => {
            if (p.id === id) {
                return { ...p, viewCount: (p.viewCount || 0) + 1 };
            }
            return p;
        });
        localStorage.setItem('userPins', JSON.stringify(updatedPins));

      }
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (pin) {
      document.title = `${pin.title} | Pindown`;
      // Set random counts on client side to avoid hydration mismatch
      setLikeCount(Math.floor(Math.random() * 5000) + 100);
      setShareCount(Math.floor(Math.random() * 1000) + 50);
      setSaveCount(Math.floor(Math.random() * 2000) + 70);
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
    setShareModalOpen(true);
  };

  const handleSaveClick = () => {
    if (isSaved) {
      setSaveCount(saveCount - 1);
    } else {
      setSaveCount(saveCount + 1);
    }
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

  const handleDelete = () => {
    if (!pin) return;
    const allPins = getAllPins();
    const updatedPins = allPins.filter(p => p.id !== pin.id);
    localStorage.setItem('userPins', JSON.stringify(updatedPins));
    toast({
      title: "Media Deleted",
      description: "The media has been removed from your gallery.",
    });
    router.push('/');
  };

  const renderAuthButtons = () => {
    if (isUserLoading) {
      return <div className="w-24 h-12 flex items-center justify-center"><div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div></div>
    }
    if (user) {
      return (
        <Link href="/profile">
          <img src={user.photoURL || 'https://placehold.co/48x48'} alt="User profile" className="w-12 h-12 rounded-full cursor-pointer" />
        </Link>
      );
    }
    return (
      <Button onClick={() => setLoginModalOpen(true)} className="bg-red-600 text-white rounded-full px-6 py-3 text-base font-bold hover:bg-red-700 transition-colors">
        Join
      </Button>
    )
  }
  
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
          onContextMenu={(e) => e.preventDefault()}
        />
      );
    }
    return (
      <img 
        src={pin.imageUrl} 
        alt={pin.title}
        className="w-full h-full object-contain md:rounded-l-3xl"
        onContextMenu={(e) => e.preventDefault()}
      />
    );
  };

  return (
    <>
      <LoginModal isOpen={isLoginModalOpen} onOpenChange={setLoginModalOpen} />
      {pin && (
          <ShareDialog
            isOpen={isShareModalOpen}
            onOpenChange={setShareModalOpen}
            pin={pin}
            toast={toast}
        />
      )}
      <ConfirmationDialog
        isOpen={isDeleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDelete}
        title="Delete Media"
        description="Are you sure you want to delete this media? This action cannot be undone."
      />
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
             <div className="flex items-center gap-4">
                {renderAuthButtons()}
              </div>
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
                  <h1 className="text-3xl font-bold mb-2 break-words">{pin.title}</h1>
                  <p className="text-gray-600 mb-6">{pin.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {pin.tags.map((tag) => (
                      <span key={tag} className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="mt-8 flex items-center justify-between">
                    <div className="flex items-center gap-4 text-gray-700">
                        <div onClick={handleLikeClick} className="flex items-center gap-2 cursor-pointer hover:text-red-600">
                            <Heart size={24} className={`${isLiked ? 'text-red-600 fill-red-600' : 'text-gray-700'}`} />
                            <span className="font-semibold">{likeCount.toLocaleString()}</span>
                        </div>
                        <div onClick={handleSaveClick} className="flex items-center gap-2 cursor-pointer hover:text-blue-600">
                            <Bookmark size={24} className={`${isSaved ? 'text-blue-600 fill-blue-600' : 'text-gray-700'}`} />
                            <span className="font-semibold">{saveCount.toLocaleString()}</span>
                        </div>
                        <div onClick={handleShareClick} className="flex items-center gap-2 cursor-pointer hover:text-green-600">
                            <Send size={24} />
                            <span className="font-semibold">{shareCount.toLocaleString()}</span>
                        </div>
                        <div onClick={() => setDeleteConfirmOpen(true)} className="flex items-center gap-2 cursor-pointer hover:text-red-600">
                            <Trash2 size={24} />
                        </div>
                    </div>
                    <button onClick={handleDownload} className="bg-red-600 text-white font-bold py-3 px-5 rounded-full hover:bg-red-700 transition-colors">
                        Download
                    </button>
                </div>
              </div>
            </div>
          </div>
          
          {relatedPins.length > 0 && (
            <div className="w-full px-4 pt-4 pb-12">
              <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 max-w-7xl mx-auto">
                {relatedPins.map((relatedPin) => (
                  <PinCard key={relatedPin.id} pin={relatedPin} />
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
