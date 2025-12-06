
'use client';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import ImageGrid from '@/components/image-grid';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserPlus } from 'lucide-react';
import { useUser, useFirestore } from '@/firebase';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

// Mock function to fetch user data by username/ID
const fetchUserDataByUsername = async (db: any, username: string) => {
  if (!db) return null;
  
  const userRef = doc(db, 'users', username);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    return userSnap.data();
  }

  return null;
};


export default function ProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const { user: authUser } = useUser();
  const firestore = useFirestore();
  const [profileData, setProfileData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Determine which user's profile to display
  const isMyProfile = authUser?.uid === params.username || params.username === 'me';
  const profileId = isMyProfile ? authUser?.uid : params.username;
  
  useEffect(() => {
    if (profileId && firestore) {
      setIsLoading(true);
      fetchUserDataByUsername(firestore, profileId).then(data => {
        setProfileData(data);
        setIsLoading(false);
      });
    }
  }, [profileId, firestore]);


  // In a real app, you'd fetch user data and their images based on params.username
  const userImages = PlaceHolderImages.slice(0, 10); // Mock user's images

  if (isLoading) {
    return (
        <div className="container mx-auto py-8">
            <header className="flex flex-col items-center text-center space-y-4 mb-12">
                <Skeleton className="w-24 h-24 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-5 w-64" />
                </div>
                <div className="flex items-center space-x-6 pt-2">
                    <div className="text-center">
                        <Skeleton className="h-6 w-12 mb-1" />
                        <Skeleton className="h-4 w-20" />
                    </div>
                    <div className="text-center">
                        <Skeleton className="h-6 w-12 mb-1" />
                        <Skeleton className="h-4 w-20" />
                    </div>
                    <div className="text-center">
                        <Skeleton className="h-6 w-12 mb-1" />
                        <Skeleton className="h-4 w-12" />
                    </div>
                </div>
            </header>
            <div className="text-center py-20 text-muted-foreground bg-accent/30 rounded-lg">
                <h3 className="text-lg font-semibold text-foreground">Loading Posts...</h3>
            </div>
        </div>
    );
  }
  
  if (!profileData) {
     return <div className="container mx-auto py-8 text-center">User not found.</div>;
  }

  return (
    <div className="container mx-auto py-8">
      <header className="flex flex-col items-center text-center space-y-4 mb-12">
        <Avatar className="w-24 h-24 border-4 border-card shadow-md">
          <AvatarImage src={profileData.photoURL} alt={profileData.displayName} />
          <AvatarFallback>
            {profileData.displayName?.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{profileData.displayName}</h1>
          <p className="text-muted-foreground">{profileData.bio}</p>
        </div>
        <div className="flex items-center space-x-6 pt-2">
          <div className="text-center">
            <p className="font-bold text-lg">{profileData.followers || 0}</p>
            <p className="text-sm text-muted-foreground">Followers</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg">{profileData.following || 0}</p>
            <p className="text-sm text-muted-foreground">Following</p>
          </div>
          <div className="text-center">
            <p className="font-bold text-lg">{userImages.length}</p>
            <p className="text-sm text-muted-foreground">Posts</p>
          </div>
        </div>
        {!isMyProfile && (
          <Button>
            <UserPlus className="mr-2 h-4 w-4" /> Follow
          </Button>
        )}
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
