
'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Upload } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;

    // Clean up previous preview
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    
    const objectUrl = URL.createObjectURL(selectedFile);
    
    if (selectedFile.type.startsWith('video/')) {
      const video = document.createElement('video');
      video.preload = 'metadata';

      video.onloadedmetadata = () => {
        if (video.duration > 15) {
          toast({
            variant: 'destructive',
            title: 'Upload Error',
            description: 'Video is too long. Please upload a clip that is 15 seconds or less.',
          });
          URL.revokeObjectURL(objectUrl); // Clean up immediately
          setFile(null);
          setPreview(null);
        } else {
          setFile(selectedFile);
          setPreview(objectUrl);
        }
        // No need to remove listener, video element will be garbage collected
      };

      video.onerror = () => {
        toast({
            variant: 'destructive',
            title: 'Upload Error',
            description: 'Could not read video metadata. The file may be corrupt.',
        });
        URL.revokeObjectURL(objectUrl);
        setFile(null);
        setPreview(null);
      };
      
      video.src = objectUrl;

    } else { // It's an image
      setFile(selectedFile);
      setPreview(objectUrl);
    }
  }, [toast, preview]);
  
  // Clean up the object URL when the component unmounts
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    multiple: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({
        variant: 'destructive',
        title: 'Upload Error',
        description: 'Please select a file to upload.',
      });
      return;
    }
    setIsUploading(true);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
        const base64Preview = reader.result as string;

        try {
            const newPin = {
                id: `user-${Date.now()}-${Math.random()}`,
                title,
                description,
                tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
                imageUrl: base64Preview,
                mediaType: file.type.startsWith('video/') ? 'video' : 'image',
            };

            const existingPins = JSON.parse(localStorage.getItem('userPins') || '[]');
            
            try {
              localStorage.setItem('userPins', JSON.stringify([newPin, ...existingPins]));
            } catch (error: any) {
              if (error.name === 'QuotaExceededError') {
                toast({
                  variant: "destructive",
                  title: "Storage Limit Reached",
                  description: "Browser storage is full. Please clear some space or use a smaller file.",
                });
              } else {
                 toast({
                  variant: "destructive",
                  title: "Save Error",
                  description: 'There was an error saving your pin. Please try again.',
                });
              }
              setIsUploading(false);
              return;
            }


            toast({
              title: "Pin Published!",
              description: "Your new pin is now live on the homepage.",
            });

            await new Promise(resolve => setTimeout(resolve, 1000));

            router.push('/');
        } catch (error) {
            console.error("Failed to save pin", error);
            toast({
              variant: "destructive",
              title: "Save Error",
              description: 'There was an error saving your pin. Please try again.',
            });
        } finally {
            setIsUploading(false);
        }
    }
    reader.onerror = () => {
        console.error("Failed to read file");
        toast({
            variant: "destructive",
            title: "Upload Error",
            description: 'Could not read the selected file.',
        });
        setIsUploading(false);
    }
  };

  const renderPreview = () => {
    if (!preview) return null;

    if (file?.type.startsWith('video/')) {
      return <video src={preview} controls autoPlay loop muted className="w-full h-full object-contain rounded-lg" />;
    }
    return <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />;
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100 font-sans p-4 sm:p-8">
       <header className="fixed top-0 left-0 w-full z-20 flex items-center justify-between p-4 bg-white shadow-sm">
        <Link href="/" className="flex items-center gap-2">
            <img 
                src="https://i.ibb.co/ML1CYgY/Chat-GPT-Image-Dec-6-2025-11-01-50-PM-1.png"
                alt="Pindown Logo" 
                className="h-10 w-auto object-contain"
            />
        </Link>
        <div className="flex-grow"></div>
        <Button 
          type="submit" 
          form="upload-form"
          className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full"
          disabled={isUploading || !file}
        >
          {isUploading ? 'Publishing...' : 'Publish'}
        </Button>
      </header>

      <main className="flex-1 flex items-center justify-center pt-20">
        <div className="w-full max-w-5xl">
          <form id="upload-form" onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 md:p-10">
            <div className="grid md:grid-cols-2 gap-8">
              
              <div className="flex flex-col space-y-4">
                <div
                  {...getRootProps()}
                  className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-2xl cursor-pointer h-full min-h-[450px] text-center bg-gray-50
                    ${isDragActive ? 'border-red-500' : 'border-gray-300'}
                    ${preview ? 'p-0 border-none' : ''}`}
                >
                  <input {...getInputProps()} />
                  {preview ? (
                    renderPreview()
                  ) : (
                    <div className="flex flex-col items-center gap-4 text-gray-600">
                      <div className="flex items-center justify-center w-14 h-14 bg-gray-200 rounded-full">
                        <Upload className="h-7 w-7" />
                      </div>
                      <p className="font-semibold text-lg">Choose a file or drag and drop it here</p>
                      <p className="text-sm text-gray-500 px-6">
                        We recommend using high-quality .jpg files less than 20MB or .mp4 files of 15 seconds or less.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6 flex flex-col">
                <div>
                  <Label htmlFor="title" className="text-sm font-medium text-gray-700">Title</Label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="Add a title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-2 text-lg p-4 bg-gray-100 rounded-xl border-none placeholder:text-gray-500 focus:ring-2 focus:ring-red-400"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description" className="text-sm font-medium text-gray-700">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Add a detailed description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-2 text-base p-4 bg-gray-100 rounded-xl border-none placeholder:text-gray-500 focus:ring-2 focus:ring-red-400"
                    rows={5}
                  />
                </div>
                 <div>
                  <Label htmlFor="tags" className="text-sm font-medium text-gray-700">Tags</Label>
                  <Input
                    id="tags"
                    type="text"
                    placeholder="Add tags (e.g. art, design, nature)"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="mt-2 text-base p-4 bg-gray-100 rounded-xl border-none placeholder:text-gray-500 focus:ring-2 focus:ring-red-400"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

    