
'use client';
import Link from 'next/link';
import { Camera, Search, User, Plus } from 'lucide-react';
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

export default function Header() {
  const isAuthenticated = false; // Mock authentication state

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2 mr-6">
          <Camera className="h-6 w-6 text-primary-foreground bg-primary p-0.5 rounded-md" />
          <span className="font-bold text-lg hidden sm:inline-block">
            Pinxel Gallery
          </span>
        </Link>
        <div className="flex-1 flex items-center gap-4">
          <div className="relative w-full">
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
              <Button variant="ghost" asChild>
                <Link href="/upload">Create</Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Avatar className="cursor-pointer h-9 w-9">
                    <AvatarImage src="https://i.pravatar.cc/40?u=currentuser" />
                    <AvatarFallback>
                      <User />
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem asChild>
                    <Link href="/profile/me">My Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem>Collections</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center gap-2">
               <Button variant="ghost" className="hidden md:inline-flex">Log in</Button>
               <Button>Join</Button>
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
