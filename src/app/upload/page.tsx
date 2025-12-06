
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { UploadCloud } from 'lucide-react';
import Image from 'next/image';
import { useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { uploadImageAndCreatePost } from '@/firebase/firestore/image';

export default function UploadPage() {
  const { user, status } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast({
          variant: 'destructive',
          title: 'File too large',
          description: 'Please upload a file smaller than 10MB.',
        });
        return;
      }
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file || !title) {
       toast({
        variant: 'destructive',
        title: 'Missing information',
        description: 'Please provide an image and a title.',
      });
      return;
    }

    if (!user) {
       toast({
        variant: 'destructive',
        title: 'Not authenticated',
        description: 'You must be logged in to upload an image.',
      });
      router.push('/login');
      return;
    }

    setIsSubmitting(true);
    try {
      await uploadImageAndCreatePost(file, {
        title,
        description,
        tags: tags.split(',').map(tag => tag.trim()).filter(Boolean),
        ownerId: user.uid,
      });

      toast({
        title: 'Upload successful!',
        description: 'Your image has been shared with the community.',
      });

      router.push('/');

    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Upload Failed',
        description: error.message || 'Could not upload your image. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === 'loading') {
    return <div className="container mx-auto max-w-3xl py-8 sm:py-12">Loading...</div>;
  }

  if (status === 'unauthenticated') {
    router.push('/login?redirect=/upload');
    return null;
  }
  

  return (
    <div className="container mx-auto max-w-3xl py-8 sm:py-12">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold tracking-tight">
            Upload Your Image
          </CardTitle>
          <CardDescription>
            Share your best work with the world. Please provide
            high-resolution images.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-8" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="image-upload">Image File</Label>
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="image-upload"
                  className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-accent/50 transition-colors"
                >
                  {previewUrl ? (
                     <div className="relative w-full h-full">
                       <Image src={previewUrl} alt="Image preview" fill={true} objectFit="contain" className="rounded-lg" />
                     </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <UploadCloud className="w-10 h-10 mb-3 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold">Click to upload</span> or
                        drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PNG, JPG, WEBP (MAX. 10MB)
                      </p>
                    </div>
                  )}
                  <Input id="image-upload" type="file" className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder="e.g. Sunset over the mountains" value={title} onChange={(e) => setTitle(e.target.value)} required/>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Add a detailed description about your image."
                value={description} 
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags</Label>
              <Input
                id="tags"
                placeholder="e.g. nature, landscape, sunset, mountains"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
              <p className="text-sm text-muted-foreground">
                Comma-separated tags to help people find your image.
              </p>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Image'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
