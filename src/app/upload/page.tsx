'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, ArrowLeft, ChevronDown } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [link, setLink] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreview(e.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    multiple: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert('Please select a file to upload.');
      return;
    }
    setIsUploading(true);

    // TODO: Implement actual upload logic
    console.log('Uploading:', { title, description, link, file: file.name });

    // Simulate upload
    await new Promise(resolve => setTimeout(resolve, 1500));

    setIsUploading(false);
    alert('Upload successful! (simulation)');
    router.push('/');
  };

  const handleBack = () => {
    router.push('/');
  };

  const renderPreview = () => {
    if (!preview) return null;

    if (file?.type.startsWith('video/')) {
      return <video src={preview} controls className="w-full h-full object-contain rounded-lg" />;
    }
    return <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />;
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-100 font-sans p-4 sm:p-8">
       <header className="fixed top-0 left-0 w-full z-20 flex items-center justify-between p-4 bg-gray-100">
        <Button variant="ghost" size="icon" onClick={handleBack} className="rounded-full hover:bg-gray-200">
          <ArrowLeft className="h-6 w-6" />
        </Button>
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

      <main className="flex-1 flex items-center justify-center pt-16">
        <div className="w-full max-w-5xl">
          <form id="upload-form" onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 md:p-10">
            <div className="grid md:grid-cols-2 gap-8">
              
              {/* Left side - File Upload */}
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
                        We recommend using high-quality .jpg files less than 20MB or .mp4 files less than 200MB.
                      </p>
                    </div>
                  )}
                </div>
                <Button variant="secondary" className="w-full bg-gray-200 text-black font-bold hover:bg-gray-300 py-3 rounded-lg">
                  Save from URL
                </Button>
              </div>

              {/* Right side - Form Fields */}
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
                  <Label htmlFor="link" className="text-sm font-medium text-gray-700">Link</Label>
                  <Input
                    id="link"
                    type="url"
                    placeholder="Add a link"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    className="mt-2 text-base p-4 bg-gray-100 rounded-xl border-none placeholder:text-gray-500 focus:ring-2 focus:ring-red-400"
                  />
                </div>
                
                <div className="flex-grow"></div>

                <div className="space-y-4 pt-4 border-t border-gray-200">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Board</Label>
                     <Button variant="secondary" className="w-full justify-between mt-2 text-base p-4 bg-gray-100 rounded-xl border-none hover:bg-gray-200 text-gray-500 font-normal">
                      <span>Choose a board</span>
                      <ChevronDown className="h-5 w-5" />
                    </Button>
                  </div>
                  <div>
                    <Label htmlFor="tags" className="text-sm font-medium text-gray-700">Tagged topics (0)</Label>
                    <Input
                      id="tags"
                      type="text"
                      placeholder="Search for a tag"
                      className="mt-2 text-base p-4 bg-gray-100 rounded-xl border-none placeholder:text-gray-500 focus:ring-2 focus:ring-red-400"
                    />
                  </div>
                   <div>
                    <Label className="text-sm font-medium text-gray-700">Tag products</Label>
                    <Button variant="secondary" className="mt-2 bg-gray-200 hover:bg-gray-300 text-black font-semibold">
                      Add products
                    </Button>
                  </div>
                  <div className="text-center">
                    <Button variant="ghost" className="text-sm text-gray-600 hover:text-black">
                      More options <ChevronDown className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
