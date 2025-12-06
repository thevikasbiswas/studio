
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Download, MoreHorizontal, MessageCircle } from 'lucide-react';
import { notFound, useParams } from 'next/navigation';
import MOCK_PINS_DATA from '@/lib/pins.json';
import { PinCard } from '@/components/PinCard';

// Define the structure of a Pin
interface Pin {
  id: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  mediaType: 'image' | 'video';
}

// Function to fetch a single pin by ID from all sources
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
  
  // De-duplicate pins by original id, giving priority to user pins.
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
  const id = params.id as string;

  const [pin, setPin] = useState<Pin | null>(null);
  const [relatedPins, setRelatedPins] = useState<Pin[]>([]);
  const [loading, setLoading] = useState(true);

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
        setRelatedPins(related);

      }
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (pin) {
      document.title = `${pin.title} | Clipik.ai`;
    }
  }, [pin]);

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
          className="w-full h-full object-cover rounded-l-3xl" 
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
        className="w-full h-full object-cover rounded-l-3xl"
      />
    );
  };

  return (
    <>
      <div className="min-h-screen bg-white flex flex-col items-center justify-start p-4 sm:p-8">
        <div className="fixed top-4 left-4 z-10">
          <Link href="/" passHref>
             <div className="w-12 h-12 flex items-center justify-center cursor-pointer flex-shrink-0">
                <img 
                  src="https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"
                  alt="Clipik Logo" 
                  className="h-10 w-auto object-contain"
                />
              </div>
          </Link>
        </div>
        <div className="w-full max-w-5xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden mt-16">
          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Media Side */}
            <div className="bg-black flex items-center justify-center max-h-[80vh]">
              <MediaElement />
            </div>

            {/* Content Side */}
            <div className="p-8 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div className="flex gap-2">
                    <button className="p-2 hover:bg-gray-100 rounded-full"><MoreHorizontal size={20} /></button>
                    <button className="p-2 hover:bg-gray-100 rounded-full"><Download size={20} /></button>
                  </div>
                  <button className="bg-red-600 text-white font-bold py-3 px-5 rounded-full hover:bg-red-700 transition-colors">
                    Save
                  </button>
                </div>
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
              
              <div className="mt-8">
                <h2 className="text-xl font-semibold mb-4">Comments</h2>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gray-300 rounded-full flex-shrink-0 flex items-center justify-center">
                    <MessageCircle size={24} className="text-gray-600" />
                  </div>
                  <div className="flex-1">
                     <p className="text-gray-500 text-sm">No comments yet. Be the first to share your thoughts!</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {relatedPins.length > 0 && (
        <div className="w-full px-4 pb-12 mt-12">
          <h2 className="text-2xl font-bold text-center mb-8">More like this</h2>
          <div className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-4 space-y-4 max-w-7xl mx-auto">
            {relatedPins.map((relatedPin) => (
              <PinCard key={relatedPin.id} pin={relatedPin} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
