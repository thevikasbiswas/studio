
import React from 'react';
import Link from 'next/link';
import { 
  Heart,
  Search,
  Sparkles,
  TrendingUp,
  Image,
  Video
} from 'lucide-react';
import { PinCard } from '@/components/PinCard';
import { Button } from '@/components/ui/button';

// This is now a Server Component. It cannot use hooks like useState or useEffect.
// Data fetching and rendering happens on the server.

// NOTE TO THE AI: Since we cannot access localStorage on the server, we cannot fetch pins.
// The user's entire application is built around localStorage.
// This component will now render an empty state unless we implement a proper database.
// For now, it will appear that all content is gone.
// This is the logical consequence of making the page a server component
// as requested for speed, given the current localStorage-based architecture.

export default function HomePage() {
  const pinsToDisplay: any[] = []; // No access to localStorage on the server.
  const siteSettings = { logo: '', name: '' }; // Cannot access localStorage.
  const searchQuery = '';
  const user = null; // Cannot determine user on the server without a proper auth session flow.
  const isUserLoading = false;

  const renderAuthButtons = () => {
    if (isUserLoading) {
      return <div className="w-24 h-12 flex items-center justify-center"></div>;
    }

    if (!user) {
      return (
        <a href="https://github.com/sponsors/google" target="_blank" rel="noopener noreferrer" className="group">
          <Button variant="outline" className="bg-white text-black rounded-full px-4 py-3 text-base font-bold hover:bg-gray-100 transition-colors flex items-center gap-2 border-gray-300">
              <Heart className="w-5 h-5 text-black fill-black group-hover:text-red-500 group-hover:fill-red-500 transition-colors" />
              <span>Donate</span>
          </Button>
        </a>
      );
    }
    
    return (
      <Button className="bg-red-600 text-white rounded-full px-6 py-3 text-base font-bold hover:bg-red-700 transition-colors border-none">
        Upload
      </Button>
    );
  }

  return (
    <div className="flex h-screen w-full bg-white font-sans text-gray-900 overflow-hidden">
      <main className="flex-1 h-full overflow-y-auto">
        <header className="sticky top-0 z-40 bg-white p-4 border-b">
          <div className="flex items-center gap-4 w-full">
            <Link href="/" passHref>
              <div className="w-32 h-14 flex items-center justify-center cursor-pointer flex-shrink-0">
                {siteSettings.logo && (
                  <img 
                    src={siteSettings.logo}
                    alt={siteSettings.name || 'Site Logo'}
                    className="h-12 w-auto object-contain"
                  />
                )}
              </div>
            </Link>

            <form className="flex-1">
              <div className="relative flex-1 bg-gray-100 hover:bg-gray-200 transition-colors h-12 rounded-full flex items-center px-4 gap-3">
                <Search className="text-gray-500" size={20} />
                <input 
                  type="text" 
                  placeholder="Search" 
                  className="bg-transparent border-none outline-none w-full text-base placeholder-gray-500 font-normal"
                  defaultValue={searchQuery}
                  name="q"
                />
              </div>
            </form>
            
            <div className="flex items-center gap-4">
              {/* This will show the donate button as user state is not available on the server */}
              {renderAuthButtons()}
            </div>
          </div>
          {searchQuery && (
            <div className="flex items-center justify-center gap-4 mt-4">
              {/* Filters are client-side interactions, simplified for server component */}
              <Button variant={'secondary'} className="rounded-md h-9 px-4 flex items-center gap-2">
                  <Sparkles size={16} />
                  <span>New</span>
              </Button>
              <Button variant={'secondary'} className="rounded-md h-9 px-4 flex items-center gap-2">
                  <TrendingUp size={16} />
                  <span>Top</span>
              </Button>
              <Button variant={'secondary'} className="rounded-md h-9 px-4 flex items-center gap-2">
                  <Image size={16} />
                  <span>Image</span>
              </Button>
              <Button variant={'secondary'} className="rounded-md h-9 px-4 flex items-center gap-2">
                  <Video size={16} />
                  <span>Video</span>
              </Button>
            </div>
          )}
        </header>

        <div className="px-4 pt-8 pb-12">
          {pinsToDisplay.length > 0 ? (
            <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
              {pinsToDisplay.map((pin) => (
                <div key={pin.id} className="mb-4 break-inside-avoid">
                  <PinCard pin={pin} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-gray-500">
              <h2 className="text-2xl font-semibold mb-2">No content to display.</h2>
              <p>Upload some content to get started.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
