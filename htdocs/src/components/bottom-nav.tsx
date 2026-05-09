
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Calendar, Bell, User, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useUser();
  const firestore = useFirestore();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile } = useDoc(userDocRef);

  if (!user) return null;

  const navItems = [
    { label: 'Home', href: '/dashboard', icon: Home },
    { label: 'Bookings', href: '/bookings', icon: Calendar },
    { label: 'Alerts', href: '/chat', icon: Bell },
    // फक्त ॲडमिन रोल असलेल्या युजर्सनाच ॲडमिन टॅब दिसेल
    ...(profile?.role === 'admin' ? [{ label: 'Admin', href: '/admin', icon: ShieldCheck }] : []),
    { label: 'Profile', href: '/profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex h-24 items-center justify-around border-t bg-white/80 backdrop-blur-xl px-6 pb-6 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => {
        const isActive = pathname === item.href || (item.href === '/chat' && pathname.startsWith('/chat'));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center gap-1.5 transition-all relative",
              isActive ? "text-primary" : "text-gray-400"
            )}
          >
            {isActive && (
              <span className="absolute -top-3 w-10 h-1 bg-primary rounded-full" />
            )}
            <item.icon 
              className={cn("h-7 w-7 transition-all", isActive && "scale-110")} 
              strokeWidth={isActive ? 3 : 2} 
            />
            <span className={cn("text-[10px] font-black uppercase tracking-widest", isActive ? "opacity-100" : "opacity-60")}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
