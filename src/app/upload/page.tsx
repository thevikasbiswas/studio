'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud, ArrowLeft } from 'lucide-react';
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
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    if (selectedFile) {
      setFile(selectedFile);
      const previewUrl = URL.createObjectURL(selectedFile);
      setPreview(previewUrl);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert('Please select a file to upload.');
      return;
    }
    setIsUploading(true);

    // TODO: Implement actual upload logic to Firebase Storage and Firestore
    console.log('Uploading:', { title, description, file: file.name });

    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    setIsUploading(false);
    alert('Upload successful! (simulation)');
    router.push('/');
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      <header className="sticky top-0 z-10 flex items-center justify-between p-4 bg-white border-b">
        <Button variant="ghost" size="icon" onClick={handleBack}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <h1 className="text-xl font-bold">Create Pin</h1>
        <div className="w-10"></div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Left side - File Upload */}
            <div
              {...getRootProps()}
              className={`flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer h-full min-h-[300px] text-center
                ${isDragActive ? 'border-red-500 bg-red-50' : 'border-gray-300'}
                ${preview ? 'p-0' : ''}`}
            >
              <input {...getInputProps()} />
              {preview ? (
                <img src={preview} alt="Preview" className="w-full h-full object-contain rounded-lg" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-500">
                  <UploadCloud className="h-12 w-12" />
                  <p className="font-semibold">
                    {isDragActive ? 'Drop the file here ...' : 'Drag and drop or click to upload'}
                  </p>
                  <p className="text-sm">Recommendation: Use high-quality .jpg files less than 20MB</p>
                </div>
              )}
            </div>

            {/* Right side - Form Fields */}
            <div className="space-y-6">
              <div>
                <Label htmlFor="title" className="text-lg font-semibold">Title</Label>
                <Input
                  id="title"
                  type="text"
                  placeholder="Add a title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-2 text-base"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description" className="text-lg font-semibold">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Tell everyone what your Pin is about"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-2 text-base"
                  rows={5}
                />
              </div>
              <div className="flex justify-end">
                <Button 
                  type="submit" 
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-6 rounded-full"
                  disabled={isUploading || !file}
                >
                  {isUploading ? 'Publishing...' : 'Publish'}
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
