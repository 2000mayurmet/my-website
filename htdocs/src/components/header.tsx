
'use client';

import { Menu, User, Loader2, LogOut, LayoutDashboard, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
} from '@/components/ui/sheet';
import Link from 'next/link';
import { useState } from 'react';
import { Logo } from './logo';
import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { signOut } from 'firebase/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRouter } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

export function Header() {
  const [isSheetOpen, setSheetOpen] = useState(false);
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userDocRef);

  const handleLogout = async () => {
    await signOut(auth);
    router.push('/');
  };

  const navLinks = [
    { href: '/#cars', label: 'Cars' },
    profile?.role === 'driver' 
      ? { href: '/payments', label: 'Payments' } 
      : { href: '/#about', label: 'About Us' },
    { href: '/#contact', label: 'Contact' },
  ];

  const NavLink = ({
    href,
    label,
    className = '',
  }: {
    href: string;
    label: string;
    className?: string;
  }) => (
    <Link
      href={href}
      onClick={() => setSheetOpen(false)}
      className={cn(
        "text-[11px] font-black uppercase tracking-[0.15em] text-muted-foreground transition-all hover:text-primary hover:tracking-[0.2em]",
        className
      )}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full bg-white/70 backdrop-blur-xl border-b border-slate-100/50">
      <div className="container mx-auto flex h-20 items-center justify-between px-6">
        <Logo />

        <nav className="hidden items-center gap-10 lg:flex">
          {navLinks.map((link) => (
            <NavLink key={link.href + link.label} {...link} />
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          {isUserLoading ? (
            <div className="h-10 w-10 flex items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-primary/50" />
            </div>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="relative group flex items-center gap-2 outline-none">
                  <div className="relative h-11 w-11 rounded-2xl p-0.5 border-2 border-primary/10 group-hover:border-primary/40 transition-all duration-300">
                    <Avatar className="h-full w-full rounded-[14px]">
                      <AvatarImage src={user.photoURL || undefined} />
                      <AvatarFallback className="bg-primary text-white font-black text-xs">
                        {user.email?.[0]?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-72 rounded-[2.5rem] p-4 border-none shadow-2xl mt-4 bg-white/95 backdrop-blur-md" align="end">
                <DropdownMenuLabel className="font-normal p-4 pb-6">
                  <div className="flex flex-col space-y-2">
                    <p className="text-xl font-black leading-none text-gray-900 tracking-tight">
                      {profile?.name || user.displayName || 'User'}
                    </p>
                    <div className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/5 text-[10px] font-black text-primary uppercase tracking-widest w-fit">
                      {profile?.role || 'Guest'}
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-100/50 mb-2" />
                <DropdownMenuItem onClick={() => router.push('/profile')} className="rounded-2xl p-3.5 font-bold cursor-pointer focus:bg-primary/5 group">
                  <UserCircle className="mr-3 h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
                  My Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push('/dashboard')} className="rounded-2xl p-3.5 font-bold cursor-pointer focus:bg-primary/5 group">
                  <LayoutDashboard className="mr-3 h-5 w-5 text-slate-400 group-hover:text-primary transition-colors" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-100/50 mt-2 mb-2" />
                <DropdownMenuItem onClick={handleLogout} className="rounded-2xl p-3.5 font-bold cursor-pointer text-rose-500 focus:bg-rose-50 focus:text-rose-600 group">
                  <LogOut className="mr-3 h-5 w-5 text-rose-300 group-hover:text-rose-500 transition-colors" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-3">
              <Button variant="ghost" asChild className="rounded-2xl font-black uppercase text-[10px] tracking-widest px-8 h-12 hover:bg-slate-50">
                <Link href="/login">Log In</Link>
              </Button>
              <Button asChild className="rounded-2xl font-black uppercase text-[10px] tracking-widest px-8 h-12 shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
                <Link href="/signup">Sign Up</Link>
              </Button>
            </div>
          )}
        </div>

        <div className="lg:hidden">
          <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-slate-50/80 border border-slate-100/50">
                <Menu className="h-6 w-6 text-slate-600" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-full max-w-[320px] rounded-r-[3rem] border-none shadow-2xl p-0 overflow-hidden">
              <div className="h-full flex flex-col bg-white">
                <SheetHeader className="p-8 pb-4">
                  <Logo />
                </SheetHeader>
                
                <div className="flex-1 px-8 py-8 space-y-8 overflow-y-auto">
                  <nav className="flex flex-col gap-8">
                    {navLinks.map((link) => (
                      <NavLink
                        key={link.href + link.label}
                        {...link}
                        className="text-2xl font-black tracking-tight normal-case"
                      />
                    ))}
                  </nav>
                  
                  <div className="h-px bg-slate-100 w-full" />
                  
                  <div className="flex flex-col gap-4">
                    {isUserLoading ? null : user ? (
                      <>
                        <Button
                          variant="ghost"
                          className="justify-start gap-5 h-16 rounded-[2rem] font-black text-lg bg-slate-50 border border-transparent active:border-primary/10"
                          onClick={() => {
                            setSheetOpen(false);
                            router.push('/profile');
                          }}
                        >
                          <div className="p-2.5 bg-white rounded-2xl shadow-sm"><User className="h-5 w-5 text-primary" /></div>
                          My Profile
                        </Button>
                        <Button
                          variant="ghost"
                          className="justify-start gap-5 h-16 rounded-[2rem] font-black text-lg text-rose-500 hover:bg-rose-50/50"
                          onClick={handleLogout}
                        >
                          <div className="p-2.5 bg-rose-50 rounded-2xl"><LogOut className="h-5 w-5 text-rose-500" /></div>
                          Log out
                        </Button>
                      </>
                    ) : (
                      <div className="grid gap-3">
                        <Button variant="ghost" className="h-16 rounded-[2rem] font-black text-lg bg-slate-50" asChild onClick={() => setSheetOpen(false)}>
                          <Link href="/login">Log In</Link>
                        </Button>
                        <Button className="h-16 rounded-[2rem] font-black text-lg shadow-xl shadow-primary/20" asChild onClick={() => setSheetOpen(false)}>
                          <Link href="/signup">Sign Up</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="p-8 bg-slate-50/50">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">
                    &copy; 2024 UrbanRide System
                  </p>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
