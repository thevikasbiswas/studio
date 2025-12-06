
'use client';
import Link from 'next/link';
import { Search, User, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ClipikLogo } from '@/components/clipik-logo';
import { useUser } from '@/firebase';
import { signOut } from '@/firebase/auth/client';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { user, status } = useUser();
  const router = useRouter();
  const isAuthenticated = status === 'authenticated';

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };
  
  const userInitial = user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || <User />;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 mr-6">
          <ClipikLogo className="h-8 w-auto text-primary" />
        </Link>
        <div className="flex-1 flex items-center gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for images..."
              className="pl-10 w-full"
            />
          </div>
        </div>
        <nav className="flex items-center gap-2 ml-4">
          {isAuthenticated ? (
            <>
              <Button variant="outline" asChild className="ml-2">
                 <Link href="/upload"><Plus className="mr-2 h-4 w-4"/> Upload</Link>
               </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="cursor-pointer h-9 w-9">
                    <AvatarImage src={user?.photoURL || ''} />
                    <AvatarFallback>
                      {userInitial}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href={`/profile/${user.uid}`}>My Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>Collections</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
               <Button asChild variant="ghost" className="hidden md:inline-flex"><Link href="/login">Log in</Link></Button>
               <Button asChild><Link href="/signup">Join</Link></Button>
               <Button variant="outline" asChild className="ml-2">
                 <Link href="/upload"><Plus className="mr-2 h-4 w-4"/> Upload</Link>
               </Button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
