
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Download, Search, Heart, Send, ArrowDownToLine, Eye, MoreVertical, FileText, Info, Shield, HelpCircle, UserPlus, X, BookText, LogOut, Upload, UserCircle as UserCircleIcon, Mic } from 'lucide-react';
import { notFound, useRouter } from 'next/navigation';
import { PinCard } from '@/components/PinCard';
import { useToast } from '@/components/ui/use-toast';
import ShareDialog from '@/components/ShareDialog';
import { useUser, useAuth } from '@/firebase';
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
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import { signOut } from 'firebase/auth';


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


function getPin(slug: string): Pin | undefined {
  const allPins = getAllPins();
  return allPins.find((pin) => pin.slug === slug);
}


export function DownloadPageHeader({ slug }: { slug: string }){
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [siteSettings, setSiteSettings] = useState<{logo?: string, name?: string}>({});
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchableTerms, setSearchableTerms] = useState<string[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  
  const [isClient, setIsClient] = useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);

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

  const handleSignOut = async () => {
    await signOut(auth);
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
            <Button
              onClick={() => setLoginModalOpen(true)}
              variant="default"
              className="rounded-full px-6 py-3 text-base font-bold transition-colors"
            >
              Login
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full focus-visible:ring-0 focus-visible:ring-offset-0">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[220px]">
                  <DropdownMenuLabel>Get Started</DropdownMenuLabel>
                  <DropdownMenuItem onSelect={() => setLoginModalOpen(true)} className="text-sm py-1.5 cursor-pointer">
                    Log in or Join
                  </DropdownMenuItem>
                   <DropdownMenuItem onSelect={() => router.push('/admin')} className="text-sm py-1.5 cursor-pointer">
                    Admin / Manager Access
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Company</DropdownMenuLabel>
                    <DropdownMenuItem onSelect={() => {}} className="text-sm py-1.5 cursor-pointer">
                      About us
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => window.open('https://creativecommons.org/publicdomain/zero/1.0/', '_blank')} className="text-sm py-1.5 cursor-pointer">
                      License
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => {}} className="text-sm py-1.5 cursor-pointer">
                      Terms of Service
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => {}} className="text-sm py-1.5 cursor-pointer">
                      Privacy Policy
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      );
    }
    
    return (
      <div className="flex items-center gap-2">
        <Button onClick={() => router.push('/admin')} className="bg-primary text-white rounded-full px-6 py-3 text-base font-bold hover:bg-primary/90 transition-colors">
          Upload
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {user.photoURL ? (
              <img src={user.photoURL} alt="User profile" className="h-10 w-10 rounded-full cursor-pointer" />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gray-300 cursor-pointer flex items-center justify-center">
                <UserCircleIcon className="h-6 w-6 text-white" />
              </div>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[200px]">
            <DropdownMenuItem onSelect={handleSignOut} className="text-sm py-1.5 cursor-pointer focus:bg-accent focus:text-accent-foreground">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <>
      <LoginModal isOpen={isLoginModalOpen} onOpenChange={setLoginModalOpen} />
      <header className="sticky top-0 z-40 bg-white p-4 w-full">
        <div className="flex items-center gap-4 w-full">
          <Link href="/" passHref>
            <div className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
              <div className="w-full h-full flex items-center justify-center">
                {isClient && siteSettings.logo ? (
                  <img 
                    src={siteSettings.logo}
                    alt={siteSettings.name || 'Site Logo'}
                    className="h-12 w-auto object-contain"
                  />
                ) : (
                  <div className="w-32 h-12 bg-gray-200 rounded-md"></div>
                )}
              </div>
            </div>
          </Link>

          <form onSubmit={handleSearchSubmit} className="flex-1" ref={searchContainerRef}>
            <div className="relative flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-2xl flex items-center px-4 gap-3">
              <Search className="text-gray-500" size={20} />
              <input 
                type="text" 
                placeholder="Search" 
                className="bg-transparent border-none outline-none w-full text-base placeholder-gray-500 font-normal"
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setShowSuggestions(suggestions.length > 0 && searchQuery.length > 0)}
              />
               <Mic className="text-gray-500 cursor-pointer" size={20} />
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
    </>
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
        const foundPin = getPin(slug);
        
        if (foundPin) {
            const allPins = getAllPins();
            const pinIndex = allPins.findIndex(p => p.id === foundPin.id);

            if (pinIndex !== -1) {
                foundPin.viewCount = (foundPin.viewCount || 0) + 1;
                allPins[pinIndex] = foundPin;
                localStorage.setItem('userPins', JSON.stringify(allPins));
            }
            
            setPin(foundPin);

            const currentSettings = JSON.parse(localStorage.getItem('siteSettings') || '{}');
            document.title = `${foundPin.title} | ${currentSettings.name || ''}`;

            const likedPins = JSON.parse(localStorage.getItem('likedPins') || '{}');
            if (likedPins[foundPin.id]) {
                setIsLiked(true);
            }

            hasIncrementedView.current = true;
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
          <div className="w-full max-w-6xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden my-8 h-[85vh]">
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
          className="max-h-full max-w-full w-auto h-auto object-contain"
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
        className="max-h-full max-w-full w-auto h-auto object-contain"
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
        <div className="w-full max-w-6xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden my-8">
          <div className="grid grid-cols-1 md:grid-cols-2 min-h-[85vh]">
            <div className="bg-black flex items-center justify-center p-4 md:rounded-l-3xl">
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
              
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-6 text-gray-700">
                      <div className="flex items-center gap-1.5" title={`${pin.viewCount || 0} views`}>
                          <Eye size={22} />
                          <span className="font-medium text-sm">{pin.viewCount || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5" title={`${pin.likes || 0} likes`}>
                        <button onClick={handleLikeClick} className="p-2 rounded-full hover:bg-gray-100" aria-label="Like">
                            <Heart size={22} className={`${isLiked ? 'text-primary fill-primary' : 'text-gray-700'}`} />
                        </button>
                        <span className="font-medium text-sm">{pin.likes || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5" title={`${pin.shares || 0} shares`}>
                        <button onClick={handleShareClick} className="p-2 rounded-full hover:bg-gray-100" aria-label="Share">
                            <Send size={22} />
                        </button>
                        <span className="font-medium text-sm">{pin.shares || 0}</span>
                      </div>
                      <div className="flex items-center gap-1.5" title={`${pin.downloads || 0} downloads`}>
                          <ArrowDownToLine size={22} />
                          <span className="font-medium text-sm">{pin.downloads || 0}</span>
                      </div>
                  </div>
                  <button onClick={handleDownload} className="bg-primary text-white font-bold py-3 px-6 rounded-full hover:bg-primary/90 transition-colors w-full sm:w-auto">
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
    
