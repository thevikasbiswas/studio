

'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Link as LinkIcon } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';

interface UploadDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPinUploaded: () => void;
}

const UploadDialog: React.FC<UploadDialogProps> = ({ isOpen, onOpenChange, onPinUploaded }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  const resetForm = useCallback(() => {
    setFile(null);
    setPreview(null);
    setTitle('');
    setDescription('');
    setTags('');
    setImageUrl('');
    setIsUploading(false);
  }, []);

  const handleFile = useCallback((file: File) => {
    if (!file) return;

    if (preview) {
      URL.revokeObjectURL(preview);
    }
    
    const objectUrl = URL.createObjectURL(file);
    setFile(file);
    setPreview(objectUrl);
  }, [preview]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    handleFile(acceptedFiles[0]);
  }, [handleFile]);
  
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
    noClick: !!preview, // Disable click if there is a preview
  });
  
  const handleFetchUrl = async () => {
    if (!imageUrl) {
      toast({
        variant: 'destructive',
        title: 'No URL Provided',
        description: 'Please paste a URL to fetch an image.',
      });
      return;
    }

    setIsUploading(true);
    try {
      // Use a CORS proxy if direct fetch fails
      const response = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(imageUrl)}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch image. Status: ${response.status}`);
      }
      const blob = await response.blob();
      const fetchedFile = new File([blob], title || "downloaded-media", { type: blob.type });
      handleFile(fetchedFile);
    } catch (error) {
      console.error('Failed to fetch image from URL:', error);
      toast({
        variant: 'destructive',
        title: 'Fetch Failed',
        description: 'Could not fetch the image from the provided URL. Please check the link and try again.',
      });
    } finally {
      setIsUploading(false);
    }
  };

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
                viewCount: 0,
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
              title: "Media Published!",
              description: "Your new media is now live.",
            });
            
            onPinUploaded();
            onOpenChange(false);
            resetForm();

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
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    onOpenChange(open);
  };

  const renderPreview = () => {
    if (!preview) return null;

    if (file?.type.startsWith('video/')) {
      return <video src={preview} controls autoPlay loop muted className="w-full h-full object-contain rounded-lg" />;
    }
    return <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl p-0">
          <form id="upload-dialog-form" onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 md:p-10">
            <div className="grid md:grid-cols-2 gap-8">
              
              <div className="flex flex-col space-y-4">
                <div
                  {...getRootProps()}
                  className={`relative flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-2xl h-full min-h-[450px] text-center bg-gray-50
                    ${isDragActive ? 'border-red-500' : 'border-gray-300'}
                    ${preview ? 'p-0 border-none' : ''}
                    ${!preview ? 'cursor-pointer' : ''}
                  `}
                >
                  <input {...getInputProps()} />
                  {preview ? (
                    renderPreview()
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full w-full">
                      <div className="flex flex-col items-center gap-4 text-gray-600">
                        <div className="flex items-center justify-center w-14 h-14 bg-gray-200 rounded-full">
                          <Upload className="h-7 w-7" />
                        </div>
                        <p className="font-semibold text-lg">Choose a file or drag and drop it here</p>
                        <p className="text-sm text-gray-500 px-6">
                          We recommend using high-quality .jpg files less than 20MB or .mp4 files.
                        </p>
                      </div>
                       <div className="absolute bottom-6 w-full px-6">
                        <div className="relative">
                            <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                            <Input
                                type="text"
                                placeholder="Paste image or video link"
                                value={imageUrl}
                                onChange={(e) => setImageUrl(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                className="w-full pl-10 pr-20 bg-gray-200 border-none placeholder:text-gray-500 rounded-full"
                            />
                            <Button 
                                type="button" 
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleFetchUrl();
                                }} 
                                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 px-4 rounded-full bg-red-600 hover:bg-red-700 text-white"
                                disabled={isUploading || !imageUrl}
                            >
                                {isUploading ? 'Fetching...' : 'Fetch'}
                            </Button>
                        </div>
                    </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6 flex flex-col h-full">
                <div>
                  <Input
                    id="dialog-title"
                    type="text"
                    placeholder="Add a title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-2 text-lg p-4 bg-gray-100 rounded-xl border-none placeholder:text-gray-500 focus:ring-2 focus:ring-red-400"
                    required
                  />
                </div>
                <div>
                  <Textarea
                    id="dialog-description"
                    placeholder="Add a detailed description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="mt-2 text-base p-4 bg-gray-100 rounded-xl border-none placeholder:text-gray-500 focus:ring-2 focus:ring-red-400"
                    rows={5}
                  />
                </div>
                 <div>
                  <Input
                    id="dialog-tags"
                    type="text"
                    placeholder="Add tags (e.g. art, design, nature)"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="mt-2 text-base p-4 bg-gray-100 rounded-xl border-none placeholder:text-gray-500 focus:ring-2 focus:ring-red-400"
                  />
                </div>
                <div className="flex-grow"></div>
                 <div className="flex justify-end">
                    <Button 
                        type="submit" 
                        form="upload-dialog-form"
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-5 rounded-full"
                        disabled={isUploading || !file}
                    >
                        {isUploading ? 'Publishing...' : 'Publish'}
                    </Button>
                </div>
              </div>
            </div>
          </form>
      </DialogContent>
    </Dialog>
  );
};

export default UploadDialog;
