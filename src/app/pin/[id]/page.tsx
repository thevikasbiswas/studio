
import { promises as fs } from 'fs';
import path from 'path';
import Link from 'next/link';
import { ArrowLeft, Download, MessageCircle, MoreHorizontal } from 'lucide-react';
import { notFound } from 'next/navigation';
import type { Metadata, ResolvingMetadata } from 'next';

// Define the structure of a Pin
interface Pin {
  id: string;
  title: string;
  description: string;
  tags: string[];
  imageUrl: string;
  mediaType: 'image' | 'video';
}

// Function to fetch all pins
async function getPins(): Promise<Pin[]> {
  const filePath = path.join(process.cwd(), 'src', 'lib', 'pins.json');
  try {
    const data = await fs.readFile(filePath, 'utf-8');
    const userPinsData = await fs.readFile(path.join(process.cwd(), 'src', 'lib', 'user-pins.json'), 'utf-8').catch(() => '[]');
    const pins: Pin[] = JSON.parse(data);
    const userPins: Pin[] = JSON.parse(userPinsData);
    return [...userPins, ...pins];
  } catch (error) {
    console.error("Failed to read pins data:", error);
    return [];
  }
}

// Function to fetch a single pin by ID
async function getPin(id: string): Promise<Pin | undefined> {
  const pins = await getPins();
  return pins.find((pin) => pin.id === id);
}

// Generate static paths for all pins
export async function generateStaticParams() {
  const pins = await getPins();
  return pins.map((pin) => ({
    id: pin.id,
  }));
}

// Generate metadata for the page
type Props = {
  params: { id: string };
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const pin = await getPin(params.id);

  if (!pin) {
    return {
      title: 'Pin Not Found',
    };
  }

  const previousImages = (await parent).openGraph?.images || [];

  return {
    title: `${pin.title} | Clipik.ai`,
    description: pin.description,
    openGraph: {
      title: pin.title,
      description: pin.description,
      images: [pin.imageUrl, ...previousImages],
    },
  };
}


// The Pin Detail Page Component
export default async function PinPage({ params }: { params: { id: string } }) {
  const pin = await getPin(params.id);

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
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 sm:p-8">
      <div className="fixed top-4 left-4 z-10">
        <Link href="/" passHref>
          <button className="bg-white p-3 rounded-full shadow-md hover:bg-gray-200 transition-colors">
            <ArrowLeft size={24} />
          </button>
        </Link>
      </div>
      <div className="w-full max-w-5xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Media Side */}
          <div className="bg-black">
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
  );
}

    