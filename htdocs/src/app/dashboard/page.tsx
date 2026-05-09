
'use client';

import { useUser, useDoc, useMemoFirebase, useCollection, useFirestore, deleteDocumentNonBlocking, updateDocumentNonBlocking, useAuth } from '@/firebase';
import { doc, collection, query, where, limit, increment } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Car, Search, Plus, MapPin, ChevronRight, Edit2, Trash2, MoreVertical, Check, AlertCircle, Ban, Loader2, User } from 'lucide-react';
import Link from 'next/link';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { signOut } from 'firebase/auth';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  const ridesQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || profile?.role !== 'driver') return null;
    return query(collection(firestore, 'rides'), where('driverId', '==', user.uid));
  }, [firestore, user?.uid, profile?.role]);

  const customerBookingsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || profile?.role !== 'customer') return null;
    return query(collection(firestore, 'bookings'), where('customerId', '==', user.uid), limit(10));
  }, [firestore, user?.uid, profile?.role]);

  const driverReceivedBookingsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || profile?.role !== 'driver') return null;
    return query(collection(firestore, 'bookings'), where('driverId', '==', user.uid));
  }, [firestore, user?.uid, profile?.role]);

  const { data: driverRides } = useCollection(ridesQuery);
  const { data: customerBookings } = useCollection(customerBookingsQuery);
  const { data: receivedBookings } = useCollection(driverReceivedBookingsQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
      return;
    }

    if (profile?.status === 'blocked') {
      signOut(auth).then(() => {
        router.replace('/login');
        toast({
          variant: 'destructive',
          title: 'Account Blocked',
          description: 'Your account has been blocked by the admin. Please contact support.',
        });
      });
    }
  }, [user, isUserLoading, profile?.status, auth, router, toast]);

  const handleDeleteRide = (rideId: string) => {
    if (!firestore) return;
    const rideRef = doc(firestore, 'rides', rideId);
    deleteDocumentNonBlocking(rideRef);
    toast({
      title: 'Ride Deleted',
      description: 'Your ride has been successfully deleted.',
    });
  };

  const handleConfirmBooking = (bookingId: string) => {
    if (!firestore) return;
    const bookingRef = doc(firestore, 'bookings', bookingId);
    updateDocumentNonBlocking(bookingRef, { status: 'confirmed' });
    toast({
      title: 'Booking Confirmed',
      description: 'You have successfully confirmed the customer\'s booking.',
    });
  };

  const handleDeleteBooking = (bookingId: string, rideId: string) => {
    if (!firestore) return;
    
    const bookingRef = doc(firestore, 'bookings', bookingId);
    deleteDocumentNonBlocking(bookingRef);

    if (rideId) {
      const rideRef = doc(firestore, 'rides', rideId);
      updateDocumentNonBlocking(rideRef, {
        availableSeats: increment(1)
      });
    }

    toast({
      variant: 'destructive',
      title: 'Booking Declined/Deleted',
      description: 'The booking has been removed and the seat is available again.',
    });
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="font-black text-muted-foreground animate-pulse">Checking profile...</p>
      </div>
    );
  }

  if (profile?.status === 'blocked') {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <Ban className="h-16 w-16 text-rose-500 animate-pulse" />
        <h2 className="text-2xl font-black text-gray-900">Your Account is Blocked</h2>
        <p className="text-muted-foreground font-bold">Logging you out...</p>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="space-y-8 max-w-lg mx-auto pb-10 px-4">
      <section className="mt-6">
        <h1 className="text-4xl font-black text-gray-900 tracking-tight leading-tight">
          Hello, {profile.name.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground font-bold">Have a safe journey.</p>
      </section>

      <Card className="overflow-hidden border-none shadow-2xl bg-primary text-primary-foreground rounded-[2.5rem] relative">
        <div className="absolute top-0 right-0 p-6 opacity-10">
          <Car className="h-32 w-32 rotate-12" />
        </div>
        <CardContent className="p-8 space-y-6 relative z-10">
          <div className="space-y-2">
            <h2 className="text-3xl font-black">
              {profile.role === 'driver' ? 'Share a Ride' : 'Where to?'}
            </h2>
            <p className="text-primary-foreground/80 font-medium">
              {profile.role === 'driver' 
                ? 'Share the empty seats in your vehicle.' 
                : 'Find affordable and safe rides.'}
            </p>
          </div>
          <Button asChild variant="secondary" className="w-full h-16 rounded-2xl text-xl font-black shadow-xl hover:scale-105 transition-transform">
            <Link href={profile.role === 'driver' ? "/rides/create" : "/rides/search"}>
              {profile.role === 'driver' ? <Plus className="mr-2 h-7 w-7" /> : <Search className="mr-2 h-7 w-7" />}
              {profile.role === 'driver' ? 'Post a Ride' : 'Find a Ride'}
            </Link>
          </Button>
        </CardContent>
      </Card>

      {profile.role === 'driver' && receivedBookings && receivedBookings.length > 0 && (
        <section className="space-y-5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-2xl font-black text-gray-800 tracking-tight flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-orange-500" />
              Received Bookings
            </h2>
          </div>
          <div className="grid gap-4">
            {[...receivedBookings].sort((a, b) => (a.status === 'pending' ? -1 : 1)).map((booking: any) => (
              <Card key={booking.id} className={`border-none shadow-md rounded-3xl overflow-hidden bg-white p-1 ${booking.status === 'pending' ? 'ring-2 ring-orange-200 ring-offset-2' : ''}`}>
                <CardContent className="p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-inner">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-black text-gray-900 text-lg leading-tight">{booking.customerName}</p>
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Ride #{booking.id.slice(0, 8).toUpperCase()}</p>
                      </div>
                    </div>
                    <Badge className={`rounded-full px-3 py-1 font-black text-[10px] uppercase tracking-widest border-none ${
                      booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {booking.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                    </Badge>
                  </div>
                  
                  <div className="flex gap-2 pt-1">
                    <Button 
                      onClick={() => handleConfirmBooking(booking.id)} 
                      disabled={booking.status === 'confirmed'}
                      className={cn(
                        "flex-1 rounded-2xl h-14 font-black shadow-lg",
                        booking.status === 'confirmed' ? "bg-muted text-muted-foreground" : "bg-green-600 hover:bg-green-700 text-white"
                      )}
                    >
                      <Check className="mr-2 h-5 w-5" /> 
                      {booking.status === 'confirmed' ? 'Confirmed' : 'Confirm'}
                    </Button>
                    <Button 
                      onClick={() => handleDeleteBooking(booking.id, booking.rideId)} 
                      variant="outline" 
                      className="flex-1 rounded-2xl h-14 font-black border-2 border-rose-100 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="mr-2 h-5 w-5" /> 
                      {booking.status === 'confirmed' ? 'Delete' : 'Decline'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">
            {profile.role === 'driver' ? 'Your Rides' : 'Your Bookings'}
          </h2>
        </div>

        <div className="grid gap-4">
          {(profile.role === 'driver' ? driverRides : customerBookings)?.length === 0 ? (
            <div className="p-16 text-center border-2 border-dashed rounded-[2.5rem] text-muted-foreground bg-muted/20 font-bold">
              No data yet.
            </div>
          ) : (
            (profile.role === 'driver' ? driverRides : customerBookings)?.map((item: any) => (
              <Card key={item.id} className="border-none shadow-sm hover:shadow-md transition-all rounded-[2.2rem] overflow-hidden bg-white p-1">
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-primary/5 rounded-2xl text-primary">
                      <MapPin className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-black text-gray-900 text-lg leading-tight">
                        {profile.role === 'driver' ? `${item.startLocation} → ${item.destination}` : `${item.vehicleName || 'Ride'}`}
                      </p>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                          {new Date(item.time || item.bookingDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </p>
                        {profile.role === 'customer' && (
                           <Badge className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border-none h-4 ${
                             item.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                           }`}>
                            {item.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {profile.role === 'driver' ? (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="rounded-full h-12 w-12">
                          <MoreVertical className="h-5 w-5 text-gray-400" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-[1.5rem] p-2 min-w-[140px] shadow-xl border-none">
                        <DropdownMenuItem asChild className="rounded-xl cursor-pointer p-3 focus:bg-primary focus:text-white">
                          <Link href={`/rides/edit/${item.id}`} className="flex items-center gap-3 font-bold">
                            <Edit2 className="h-4 w-4" />
                            <span>Edit Ride</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="rounded-xl cursor-pointer p-3 text-destructive focus:bg-destructive focus:text-white font-bold"
                          onClick={() => handleDeleteRide(item.id)}
                        >
                          <div className="flex items-center gap-3">
                            <Trash2 className="h-4 w-4" />
                            <span>Delete Ride</span>
                          </div>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  ) : (
                    <Link href={`/chat/${item.id}`} className="p-3 rounded-full bg-muted/50 hover:bg-primary/10 transition-colors">
                      <ChevronRight className="h-6 w-6 text-gray-400" />
                    </Link>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
