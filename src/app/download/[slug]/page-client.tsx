
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Download, Search, Heart, Send, ArrowDownToLine, Eye, LogIn, MoreVertical, FileText, Info, Shield, BookText, HelpCircle, UserPlus, X } from 'lucide-react';
import { notFound, useRouter } from 'next/navigation';
import { PinCard } from '@/components/PinCard';
import { useToast } from '@/components/ui/use-toast';
import ShareDialog from '@/components/ShareDialog';
import { useUser } from '@/firebase';
import LoginModal from '@/components/LoginModal';
import { Button } from '@/components/ui/button';
import ConfirmationDialog from '@/components/ConfirmationDialog';
import { slugify } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuGroup,
  DropdownMenuTrigger,
  DropdownMenuClose,
} from "@/components/ui/dropdown-menu"


// Define the structure of a Pin
interface Pin {
  id: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  mediaType: 'image' | 'video';
  viewCount?: number;
  likes?: number;
  downloads?: number;
  shares?: number;
}

function getAllPins(): Pin[] {
  if (typeof window !== 'undefined') {
    try {
      const pins = JSON.parse(localStorage.getItem('userPins') || '[]');
      // Ensure all pins have default counts and a slug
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


function getPin(slug: string, allPins: Pin[]): Pin | undefined {
  return allPins.find((pin) => pin.slug === slug);
}


export function DownloadPageHeader({ slug }: { slug: string }){
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const [searchQuery, setSearchQuery] = useState('');
  const [siteSettings, setSiteSettings] = useState<{logo?: string, name?: string}>({});
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchableTerms, setSearchableTerms] = useState<string[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
     setIsClient(true);
     const handleStorageChange = () => {
        const settings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
        setSiteSettings(settings);
     };

     handleStorageChange(); // Initial load
     window.addEventListener('storage', handleStorageChange);
     
     // For search suggestions
    const terms = new Set<string>();
    getAllPins().forEach(pin => {
      terms.add(pin.title.toLowerCase());
      pin.tags.forEach(tag => terms.add(tag.toLowerCase()));
    });
    setSearchableTerms(Array.from(terms));

     const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
        window.removeEventListener('storage', handleStorageChange);
        document.removeEventListener('mousedown', handleClickOutside);
    };

  }, [slug]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

   const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (query.trim()) {
      const newSuggestions = searchableTerms
        .filter(term => term.includes(query.toLowerCase()))
        .slice(0, 5); // Limit suggestions
      setSuggestions(newSuggestions);
      setShowSuggestions(newSuggestions.length > 0);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    router.push(`/?q=${encodeURIComponent(suggestion)}`);
  };

  const renderAuthButtons = () => {
    if (!isClient || isUserLoading) {
      return (
        <div className="flex items-center gap-2">
          <div className="w-28 h-12 bg-gray-200 rounded-full animate-pulse"></div>
          <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
        </div>
      );
    }

    if (!user) {
      return (
        <div className="flex items-center gap-2">
            <a href="https://www.paypal.com" target="_blank" rel="noopener noreferrer" className="group">
              <Button variant="outline" className="bg-white text-black rounded-full px-4 py-3 text-base font-bold hover:bg-gray-100 transition-colors flex items-center gap-2 border-gray-300">
                  <Heart className="w-5 h-5 text-black fill-black group-hover:text-primary group-hover:fill-primary transition-colors" />
                  <span>Donate</span>
              </Button>
            </a>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full focus-visible:ring-0 focus-visible:ring-offset-0">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[200px]">
                <DropdownMenuClose className="absolute right-2 top-2 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </DropdownMenuClose>
                <DropdownMenuGroup className="pt-4">
                  <DropdownMenuItem onSelect={() => alert("Redirect to Join as creator page")} className="text-sm py-1.5 cursor-pointer">
                    <span>Join as creator</span>
                  </DropdownMenuItem>
                   <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => alert("Redirect to About Us page")} className="text-sm py-1.5 cursor-pointer">
                    <span>About Us</span>
                  </DropdownMenuItem>
                   <DropdownMenuItem onSelect={() => alert("Redirect to Help/FAQ page")} className="text-sm py-1.5 cursor-pointer">
                    <span>Help/FAQ</span>
                  </DropdownMenuItem>
                   <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => alert("Redirect to License page")} className="text-sm py-1.5 cursor-pointer">
                    <span>License</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => alert("Redirect to Terms of Service page")} className="text-sm py-1.5 cursor-pointer">
                    <span>Terms of Service</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => alert("Redirect to Privacy Policy page")} className="text-sm py-1.5 cursor-pointer">
                    <span>Privacy Policy</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      );
    }
    
    return (
      <Button onClick={() => router.push('/admin')} className="bg-primary text-white rounded-full px-6 py-3 text-base font-bold hover:bg-primary/90 transition-colors border-none">
        Upload
      </Button>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-white p-4 w-full border-b">
      <div className="flex items-center gap-4 w-full max-w-7xl mx-auto">
        <Link href="/" passHref>
          <div className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
            {isClient ? (
                siteSettings.logo ? (
                  <img 
                    src={siteSettings.logo}
                    alt={siteSettings.name || 'Site Logo'}
                    className="h-12 w-auto object-contain"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 rounded-md"></div>
                )
            ) : (
              <div className="w-full h-full bg-gray-200 rounded-md animate-pulse"></div>
            )}
          </div>
        </Link>

        <form onSubmit={handleSearchSubmit} className="flex-1" ref={searchContainerRef}>
          <div className="relative flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-full flex items-center px-4 gap-3">
            <Search className="text-gray-500" size={20} />
            <input 
              type="text" 
              placeholder="Search" 
              className="bg-transparent border-none outline-none w-full text-base placeholder-gray-500 font-normal"
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setShowSuggestions(suggestions.length > 0 && searchQuery.length > 0)}
            />
          </div>
          {showSuggestions && (
            <div className="absolute mt-2 w-full max-w-lg lg:max-w-xl xl:max-w-2xl bg-white rounded-lg shadow-lg border z-50">
              <ul>
                {suggestions.map((s, index) => (
                  <li 
                    key={index} 
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleSuggestionClick(s)}
                  >
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </form>
          <div className="flex items-center gap-2">
            {renderAuthButtons()}
          </div>
      </div>
    </header>
  )
}

export function DownloadPageMain({ slug }: { slug: string }) {
  const router = useRouter();
  const [pin, setPin] = useState<Pin | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isShareModalOpen, setShareModalOpen] = useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const { toast } = useToast();
  const hasIncrementedView = useRef(false);

  useEffect(() => {
    if (slug && !hasIncrementedView.current) {
        const allPins = getAllPins();
        const foundPin = getPin(slug, allPins);

        if (foundPin) {
            const updatedPins = allPins.map(p => {
                if (p.id === foundPin.id) {
                    return { ...p, viewCount: (p.viewCount || 0) + 1 };
                }
                return p;
            });
            localStorage.setItem('userPins', JSON.stringify(updatedPins));
            
            const updatedPin = updatedPins.find(p => p.id === foundPin.id);

            if (updatedPin) {
                setPin(updatedPin);
                const currentSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
                document.title = `${updatedPin.title} | ${currentSettings.name || ''}`;

                const likedPins = JSON.parse(localStorage.getItem('likedPins') || '{}');
                if (likedPins[updatedPin.id]) {
                    setIsLiked(true);
                }
            }
            hasIncrementedView.current = true;
        }
        setLoading(false);
    }
  }, [slug]);


  const updatePinInStorage = (pinId: string, updates: Partial<Pin>) => {
    const allPins = getAllPins();
    const updatedPins = allPins.map(p => {
      if (p.id === pinId) {
        return { ...p, ...updates };
      }
      return p;
    });
    localStorage.setItem('userPins', JSON.stringify(updatedPins));
    return updatedPins.find(p => p.id === pinId);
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

  const handleShareClick = () => {
    setShareModalOpen(true);
  };
  
  const onShare = () => {
    if (!pin) return;
    const newShares = (pin.shares || 0) + 1;
    const updatedPin = updatePinInStorage(pin.id, { shares: newShares });
    if (updatedPin) setPin(updatedPin);
  };


  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!pin) return;
    
    const newDownloads = (pin.downloads || 0) + 1;
    const updatedPin = updatePinInStorage(pin.id, { downloads: newDownloads });
    if (updatedPin) setPin(updatedPin);

    const fileExtension = pin.mediaType === 'video' ? '.mp4' : '.jpg';
    const filename = `Clipik-${slugify(pin.title)}${fileExtension}`;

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
  
  if (loading) {
    return (
       <main className="w-full flex-1">
          <div className="w-full max-w-6xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden mt-8 mb-16 h-[85vh]">
              <div className="flex items-center justify-center h-full bg-gray-100 animate-pulse">
                  <p className="text-gray-500">Loading media...</p>
              </div>
          </div>
      </main>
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
        src={pin.imageUrl}         alt={pin.title}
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
            onShared={onShare}
        />
      )}
      <ConfirmationDialog
        isOpen={isDeleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDelete}
        title="Delete Media"
        description="Are you sure you want to delete this media? This action cannot be undone."
      />
      <main className="w-full flex-1">
        <div className="w-full max-w-6xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden mt-8 mb-16">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="bg-black flex items-center justify-center max-h-[85vh] md:rounded-l-3xl">
              <MediaElement />
            </div>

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
                  <div className="flex items-center gap-6 text-gray-700">
                      <div className="flex items-center gap-1.5">
                        <div className="p-2 rounded-full">
                            <Eye size={22} />
                        </div>
                          <span className="font-medium text-sm">{pin.viewCount || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div onClick={handleLikeClick} className="p-2 rounded-full hover:bg-gray-100 cursor-pointer">
                            <Heart size={22} className={`${isLiked ? 'text-primary fill-primary' : 'text-gray-700'}`} />
                        </div>
                        <span className="font-medium text-sm">{pin.likes || 0}</span>
                      </div>
                        <div className="flex items-center gap-1.5">
                        <div onClick={handleShareClick} className="p-2 rounded-full hover:bg-gray-100 cursor-pointer">
                            <Send size={22} />
                        </div>
                          <span className="font-medium text-sm">{pin.shares || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="p-2 rounded-full">
                            <ArrowDownToLine size={22} />
                        </div>
                          <span className="font-medium text-sm">{pin.downloads || 0}</span>
                      </div>
                  </div>
                  <button onClick={handleDownload} className="bg-primary text-white font-bold py-3 px-5 rounded-full hover:bg-primary/90 transition-colors">
                      Download
                  </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
