import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import ImageGrid from '@/components/image-grid';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus } from 'lucide-react';

export default function ProfilePage({
  params,
}: {
  params: { username: string };
}) {
  // In a real app, you'd fetch user data and their images based on params.username
  const userImages = PlaceHolderImages.slice(0, 10); // Mock user's images

  return (
    <div className="container mx-auto py-8">
      <header className="flex flex-col items-center text-center space-y-4 mb-12">
        <Avatar className="w-24 h-24 border-4 border-card shadow-md">
          <AvatarImage src={`https://i.pravatar.cc/150?u=${params.username}`} />
          <AvatarFallback>
            {params.username.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{params.username}</h1>
          <p className="text-muted-foreground">Photographer & Digital Artist</p>
        </div>
        <div className="flex items-center space-x-6 pt-2">
          <div className="text-center">
            <p className="font-bold text-lg">1.2k</p>
            <p className="text-sm text-muted-foreground">Followers</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg">560</p>
            <p className="text-sm text-muted-foreground">Following</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg">{userImages.length}</p>
            <p className="text-sm text-muted-foreground">Posts</p>
          </div>
        </div>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" /> Follow
        </Button>
      </header>

      <Tabs defaultValue="created" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto mb-8">
          <TabsTrigger value="created">Created</TabsTrigger>
          <TabsTrigger value="collections">Collections</TabsTrigger>
        </TabsList>
        <TabsContent value="created" className="mt-0">
          <ImageGrid images={userImages} />
        </TabsContent>
        <TabsContent value="collections" className="mt-0">
          <div className="text-center py-20 text-muted-foreground bg-accent/30 rounded-lg">
            <h3 className="text-lg font-semibold text-foreground">Coming Soon</h3>
            <p>User collections will be displayed here.</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
