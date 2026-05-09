
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Car, Shield, Zap, Users } from 'lucide-react';
import { useUser } from '@/firebase';

export default function LandingPage() {
  const { user } = useUser();

  return (
    <div className="flex flex-col min-h-[calc(100vh-8rem)]">
      {/* Hero Section */}
      <section className="flex-1 flex flex-col items-center justify-center text-center space-y-8 px-4 py-12">
        <div className="bg-primary/10 p-4 rounded-3xl">
          <Car className="h-16 w-16 text-primary" />
        </div>
        <div className="space-y-4 max-w-2xl">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">
            Ride Smarter with <span className="text-primary">UrbanRide</span>
          </h1>
          <p className="text-xl text-muted-foreground">
            The modern way to commute. Share rides, earn credits, and enjoy a seamless journey.
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
          {user ? (
            <Button asChild size="lg" className="w-full text-lg h-14 rounded-2xl">
              <Link href="/dashboard">Go to Dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild size="lg" className="w-full text-lg h-14 rounded-2xl">
                <Link href="/signup">Get Started</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="w-full text-lg h-14 rounded-2xl">
                <Link href="/login">Login</Link>
              </Button>
            </>
          )}
        </div>
      </section>

      {/* Features Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12 border-t">
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="bg-muted p-3 rounded-xl"><Zap className="h-6 w-6 text-primary" /></div>
          <h3 className="font-bold text-xl">Fast Booking</h3>
          <p className="text-muted-foreground text-sm">Find and book your ride in under 60 seconds with our intuitive UI.</p>
        </div>
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="bg-muted p-3 rounded-xl"><Shield className="h-6 w-6 text-primary" /></div>
          <h3 className="font-bold text-xl">Secure & Verified</h3>
          <p className="text-muted-foreground text-sm">Verified drivers and real-time chat ensure a safe commute for everyone.</p>
        </div>
        <div className="flex flex-col items-center text-center space-y-3">
          <div className="bg-muted p-3 rounded-xl"><Users className="h-6 w-6 text-primary" /></div>
          <h3 className="font-bold text-xl">Refer & Earn</h3>
          <p className="text-muted-foreground text-sm">Share your code and earn credits to pay for your next few rides.</p>
        </div>
      </section>
    </div>
  );
}
