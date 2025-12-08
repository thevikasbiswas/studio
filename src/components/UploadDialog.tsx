
'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, Sparkles } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { slugify } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Label } from '@/components/ui/label';
import { analyzeMedia } from '@/ai/flows/analyze-media-flow';


interface UploadDialogProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onPinUploaded: () => void;
  pinToEdit?: any | null;
}

const UploadDialog: React.FC<UploadDialogProps> = ({ isOpen, onOpenChange, onPinUploaded, pinToEdit }) => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadStats, setUploadStats] = useState({ total: 0, images: 0, videos: 0 });
  const router = useRouter();
  const { toast } = useToast();

  const isEditMode = !!pinToEdit;

  const resetForm = useCallback(() => {
    setFile(null);
    setPreview(null);
    setTitle('');
    setDescription('');
    setTags('');
    setIsUploading(false);
    setIsAnalyzing(false);
  }, []);

  useEffect(() => {
    if (isEditMode && pinToEdit) {
      setTitle(pinToEdit.title || '');
      setDescription(pinToEdit.description || '');
      setTags((pinToEdit.tags || []).join(', '));
      setPreview(pinToEdit.imageUrl);
    } else {
      resetForm();
    }

    if (isOpen) {
        try {
            const existingPins = JSON.parse(localStorage.getItem('userPins') || '[]');
            const stats = existingPins.reduce((acc, pin) => {
                acc.total++;
                if (pin.mediaType === 'image') {
                    acc.images++;
                } else if (pin.mediaType === 'video') {
                    acc.videos++;
                }
                return acc;
            }, { total: 0, images: 0, videos: 0 });
            setUploadStats(stats);
        } catch (error) {
            console.error("Failed to read pins from local storage", error);
            setUploadStats({ total: 0, images: 0, videos: 0 });
        }
    }
  }, [pinToEdit, isEditMode, resetForm, isOpen]);

  const handleAIAnalysis = async (file: File) => {
    if (!file) return;

    setIsAnalyzing(true);
    setTitle('Analyzing with AI...');
    setDescription('Analyzing with AI...');
    setTags('Analyzing with AI...');

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = async () => {
        const base64media = reader.result as string;
        const result = await analyzeMedia({ mediaDataUri: base64media });

        setTitle(result.title);
        setDescription(result.description);
        setTags(result.tags.join(', '));
        toast({
          title: "Analysis Complete!",
          description: "The AI has generated a title, description, and tags for you.",
        });
        setIsAnalyzing(false);
      }
      reader.onerror = (error) => {
          throw new Error("Could not read file for analysis.");
      }
    } catch (error) {
      console.error("AI analysis failed", error);
      toast({
        variant: "destructive",
        title: "AI Analysis Failed",
        description: "Could not analyze the media. Please fill in the details manually.",
      });
      // Reset fields if analysis fails
      setTitle('');
      setDescription('');
      setTags('');
      setIsAnalyzing(false);
    }
  };


  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (isEditMode) return;

    const selectedFile = acceptedFiles[0];
    if (!selectedFile) return;

    if (preview) {
      URL.revokeObjectURL(preview);
    }
    
    const objectUrl = URL.createObjectURL(selectedFile);
    setFile(selectedFile);
    setPreview(objectUrl);
    
    // Kick off AI analysis
    handleAIAnalysis(selectedFile);
  }, [preview, isEditMode]);
  
  useEffect(() => {
    return () => {
      if (preview && !isEditMode) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview, isEditMode]);

  useEffect(() => {
    if (!isOpen || isEditMode) return;

    const handlePaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            onDrop([file]);
            event.preventDefault();
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);

    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, [isOpen, onDrop, isEditMode]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    multiple: false,
    noClick: !!preview,
    disabled: isEditMode,
  });

  const generateUniqueSlug = (baseSlug: string, existingPins: any[]): string => {
    let finalSlug = baseSlug;
    let counter = 1;
    const existingSlugs = new Set(existingPins.map(p => p.slug));

    while (existingSlugs.has(finalSlug)) {
        finalSlug = `${baseSlug}-${counter}`;
        counter++;
    }
    return finalSlug;
  };

  const handleUpdate = async () => {
    setIsUploading(true);
    try {
        const existingPins = JSON.parse(localStorage.getItem('userPins') || '[]');
        let slug = pinToEdit.slug;

        if (pinToEdit.title !== title) {
            const baseSlug = slugify(title);
            const otherPins = existingPins.filter(p => p.id !== pinToEdit.id);
            slug = generateUniqueSlug(baseSlug, otherPins);
        }

        const updatedPin = {
            ...pinToEdit,
            title,
            slug,
            description,
            tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
        };
        
        const pinIndex = existingPins.findIndex(p => p.id === pinToEdit.id);
        
        if (pinIndex !== -1) {
            existingPins[pinIndex] = updatedPin;
            localStorage.setItem('userPins', JSON.stringify(existingPins));
            toast({
              title: "Media Updated!",
              description: "Your changes have been saved.",
            });
            onPinUploaded();
            onOpenChange(false);
        } else {
            throw new Error("Pin not found for update.");
        }
    } catch (error) {
        console.error("Failed to update pin", error);
        toast({
          variant: "destructive",
          title: "Update Error",
          description: 'There was an error saving your changes. Please try again.',
        });
    } finally {
        setIsUploading(false);
    }
  }

  const handleCreate = async () => {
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
            const existingPins = JSON.parse(localStorage.getItem('userPins') || '[]');
            const baseSlug = slugify(title);
            const finalSlug = generateUniqueSlug(baseSlug, existingPins);

            const newPin = {
                id: `user-${Date.now()}-${Math.random()}`,
                title,
                slug: finalSlug,
                description,
                tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
                imageUrl: base64Preview,
                mediaType: file.type.startsWith('video/') ? 'video' : 'image',
                viewCount: 0,
            };

            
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
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditMode) {
      handleUpdate();
    } else {
      handleCreate();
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

    const mediaType = isEditMode ? pinToEdit.mediaType : file?.type;

    if (mediaType?.startsWith('video/')) {
      return <video src={preview} controls autoPlay loop muted className="w-full h-full object-contain rounded-lg" />;
    }
    return <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />;
  };

  const renderAnalysisSpinner = () => (
    <div className="absolute inset-0 bg-white/80 flex items-center justify-center rounded-xl z-10">
        <div className="flex items-center gap-2 text-gray-700">
            <Sparkles className="h-5 w-5 animate-spin" />
            <span className="font-semibold">Analyzing...</span>
        </div>
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-4xl p-0 grid grid-rows-[auto,1fr,auto] max-h-[90vh]">
        <DialogHeader className="p-6 pb-2">
            <DialogTitle className="text-xl">{isEditMode ? 'Edit Media' : 'Upload Media'}</DialogTitle>
        </DialogHeader>
          <form id="upload-dialog-form" onSubmit={handleSubmit} className="overflow-hidden">
            <ScrollArea className="h-full">
              <div className="grid md:grid-cols-2 gap-8 px-6 pb-6">
                <div className="flex flex-col space-y-4">
                  <div
                    {...getRootProps()}
                    className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-2xl h-full min-h-[450px] text-center
                      ${isEditMode ? 'bg-gray-200' : 'bg-gray-50'}
                      ${isDragActive ? 'border-red-500' : 'border-gray-300'}
                      ${preview ? 'p-0 border-none' : ''}
                      ${!preview && !isEditMode ? 'cursor-pointer' : 'cursor-default'}
                    `}
                  >
                    <input {...getInputProps()} />
                    {preview ? (
                      renderPreview()
                    ) : (
                      <div className="flex flex-col items-center gap-4 text-gray-600">
                        <div className="flex items-center justify-center w-14 h-14 bg-gray-200 rounded-full">
                          <Upload className="h-7 w-7" />
                        </div>
                        <p className="font-semibold text-lg">Choose a file, paste an image, or drag and drop it here</p>
                        <p className="text-sm text-gray-500 px-6">
                          We recommend using high-quality .jpg files less than 20MB or .mp4 files.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6 flex flex-col h-full">
                  <div className="space-y-2 relative">
                    <Label htmlFor="dialog-title" className="text-sm font-medium text-gray-700">Title</Label>
                    <Input
                      id="dialog-title"
                      type="text"
                      placeholder="Add a title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="text-base p-3 bg-gray-100 rounded-xl border-none placeholder:text-gray-400 focus:ring-2 focus:ring-red-400"
                      required
                      disabled={isAnalyzing}
                    />
                     {isAnalyzing && renderAnalysisSpinner()}
                  </div>
                  <div className="space-y-2 relative">
                    <Label htmlFor="dialog-description" className="text-sm font-medium text-gray-700">Description</Label>
                    <Textarea
                      id="dialog-description"
                      placeholder="Add a detailed description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="text-base p-3 bg-gray-100 rounded-xl border-none placeholder:text-gray-400 focus:ring-2 focus:ring-red-400"
                      rows={5}
                      disabled={isAnalyzing}
                    />
                    {isAnalyzing && renderAnalysisSpinner()}
                  </div>
                  <div className="space-y-2 relative">
                    <Label htmlFor="dialog-tags" className="text-sm font-medium text-gray-700">Tags</Label>
                    <Input
                      id="dialog-tags"
                      type="text"
                      placeholder="Add tags (e.g. art, design, nature)"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      className="text-base p-3 bg-gray-100 rounded-xl border-none placeholder:text-gray-400 focus:ring-2 focus:ring-red-400"
                      disabled={isAnalyzing}
                    />
                    {isAnalyzing && renderAnalysisSpinner()}
                  </div>
                </div>
              </div>
            </ScrollArea>
          </form>
          <DialogFooter className="p-6 pt-4 border-t">
             <div className="flex justify-between items-center w-full">
                <div className="text-sm text-gray-500">
                    <p><span className="font-bold">{uploadStats.total}</span> total uploads ({uploadStats.images} images, {uploadStats.videos} videos)</p>
                </div>
                <Button 
                    type="submit" 
                    form="upload-dialog-form"
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full"
                    disabled={isUploading || isAnalyzing || (!file && !isEditMode)}
                >
                    {isUploading ? (isEditMode ? 'Saving...' : 'Publishing...') : (isEditMode ? 'Save Changes' : 'Publish')}
                </Button>
            </div>
          </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UploadDialog;
