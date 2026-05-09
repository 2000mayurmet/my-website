
'use client';

import { useCollection, useMemoFirebase, useFirestore, useUser, addDocumentNonBlocking, updateDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, query, where, doc, increment } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { Car, Clock, Search, Loader2, Users, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

export default function SearchRidesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  const { data: profile } = useDoc(userDocRef);

  const ridesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'rides'), where('status', '==', 'active'));
  }, [firestore, user]);

  const { data: rides, isLoading } = useCollection(ridesQuery);

  const filteredRides = rides?.filter(ride => 
    ride.startLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ride.destination.toLowerCase().includes(searchTerm.toLowerCase())
  );

  async function handleBook(ride: any) {
    if (!user || !profile || !firestore) {
      router.push('/login');
      return;
    }
    
    if (ride.availableSeats <= 0) {
      toast({ variant: 'destructive', title: 'Ride Full', description: 'No more seats available.' });
      return;
    }

    try {
      const bookingsRef = collection(firestore, 'bookings');
      addDocumentNonBlocking(bookingsRef, {
        rideId: ride.id,
        customerId: user.uid,
        customerName: profile.name,
        driverId: ride.driverId,
        driverName: ride.driverName,
        vehicleName: ride.vehicleName,
        status: 'pending',
        bookingDate: new Date().toISOString(),
      });

      const rideRef = doc(firestore, 'rides', ride.id);
      updateDocumentNonBlocking(rideRef, {
        availableSeats: increment(-1)
      });

      toast({ title: 'Booking Requested!', description: 'Waiting for driver confirmation.' });
      router.push('/dashboard');
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Booking Failed', description: 'Please try again.' });
    }
  }

  return (
    <div className="space-y-6 max-w-lg mx-auto pb-10">
      <div className="px-2 space-y-4">
        <h1 className="text-3xl font-black text-gray-900">Search Rides</h1>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
            <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
          </div>
          <Input 
            className="pl-12 h-14 rounded-2xl border-none shadow-sm bg-white text-lg focus-visible:ring-primary focus-visible:ring-2" 
            placeholder="Where are you going?" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 px-2">
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
          </div>
        ) : filteredRides?.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed">
            <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
            <p className="text-muted-foreground font-bold">No available rides found.</p>
          </div>
        ) : (
          filteredRides?.map((ride) => (
            <Card key={ride.id} className="overflow-hidden border-none shadow-xl rounded-[2rem] bg-white group hover:scale-[1.01] transition-transform">
              <CardContent className="p-0">
                <div className="bg-primary/5 p-6 border-b border-primary/5">
                   <div className="flex justify-between items-center mb-1">
                      <div className="flex items-center gap-3 text-xl font-black text-gray-900">
                        {ride.startLocation} 
                        <ArrowRight className="h-5 w-5 text-primary" /> 
                        {ride.destination}
                      </div>
                   </div>
                   <div className="flex items-center gap-2 text-primary font-bold text-sm">
                     <Clock className="h-4 w-4" />
                     {new Date(ride.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                   </div>
                </div>
                <div className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center font-bold text-primary">
                        {ride.driverName[0]}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{ride.driverName}</p>
                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{ride.vehicleName}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1 text-primary bg-primary/10 px-3 py-1 rounded-full text-xs font-black">
                        <Users className="h-3 w-3" />
                        {ride.availableSeats} Seats
                      </div>
                    </div>
                  </div>

                  <Button 
                    className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg" 
                    onClick={() => handleBook(ride)} 
                    disabled={ride.availableSeats <= 0}
                  >
                    {ride.availableSeats > 0 ? 'Book This Ride' : 'Ride Full'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
