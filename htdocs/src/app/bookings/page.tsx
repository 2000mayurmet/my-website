
'use client';

import { useCollection, useMemoFirebase, useFirestore, useUser, useDoc, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, where, doc, increment, getDoc, updateDoc } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, User, MessageSquare, Loader2, Clock, MapPin, ArrowUpRight, Star } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

export default function BookingsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [ratingBooking, setRatingBooking] = useState<any>(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  const { data: profile } = useDoc(userDocRef);

  const bookingsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || !profile) return null;
    const field = profile.role === 'driver' ? 'driverId' : 'customerId';
    return query(collection(firestore, 'bookings'), where(field, '==', user.uid));
  }, [firestore, user?.uid, profile]);

  const { data: rawBookings, isLoading } = useCollection(bookingsQuery);

  const bookings = rawBookings ? [...rawBookings].sort((a, b) => 
    new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime()
  ) : null;

  const handleRateDriver = async () => {
    if (!firestore || !ratingBooking || selectedRating === 0) return;
    setIsSubmittingRating(true);

    try {
      const driverRef = doc(firestore, 'users', ratingBooking.driverId);
      const driverSnap = await getDoc(driverRef);
      
      if (driverSnap.exists()) {
        const driverData = driverSnap.data();
        const currentCount = driverData.ratingCount || 0;
        const currentSum = driverData.ratingSum || 0;
        
        const newCount = currentCount + 1;
        const newSum = currentSum + selectedRating;
        const newAverage = newSum / newCount;

        await updateDoc(driverRef, {
          ratingCount: newCount,
          ratingSum: newSum,
          rating: newAverage
        });

        const bookingRef = doc(firestore, 'bookings', ratingBooking.id);
        updateDocumentNonBlocking(bookingRef, { rated: true });

        toast({
          title: 'Rating Submitted!',
          description: 'Thank you for your rating.',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Something went wrong while rating.',
      });
    } finally {
      setIsSubmittingRating(false);
      setRatingBooking(null);
      setSelectedRating(0);
    }
  };

  if (isLoading) return <div className="text-center py-24"><Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" /></div>;

  return (
    <div className="space-y-8 max-w-lg mx-auto px-4 mt-6 pb-24">
      <div className="px-1 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Bookings</h1>
          <p className="text-sm text-muted-foreground font-bold mt-1">All your bookings</p>
        </div>
        {bookings && bookings.length > 0 && (
          <Badge className="mb-1 rounded-full px-3 py-1 bg-primary/10 text-primary border-none font-black text-[10px] uppercase tracking-widest">
            Total: {bookings.length}
          </Badge>
        )}
      </div>
      
      {!bookings || bookings.length === 0 ? (
        <div className="p-20 text-center text-muted-foreground bg-muted/10 border-2 border-dashed rounded-[2.5rem] font-black text-lg">
          No bookings found.
        </div>
      ) : (
        <div className="grid gap-5">
          {bookings.map((booking, index) => (
            <Card key={booking.id} className={`border-none shadow-md rounded-[2.5rem] overflow-hidden bg-white ${index === 0 ? 'ring-2 ring-primary ring-offset-4' : ''}`}>
              <CardContent className="p-0">
                <div className="p-5 bg-muted/30 flex justify-between items-center border-b">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    <span className="text-xs font-black text-gray-500 uppercase tracking-widest">
                      {new Date(booking.bookingDate).toLocaleDateString()} • {new Date(booking.bookingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {index === 0 && (
                      <Badge className="bg-primary text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase">Latest</Badge>
                    )}
                    <Badge className={`rounded-full px-4 py-1 font-black border-none capitalize text-[10px] tracking-widest ${
                      booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                    }`}>
                      {booking.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                    </Badge>
                  </div>
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <User className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">
                          {profile?.role === 'driver' ? 'Customer' : 'Driver'}
                        </p>
                        <p className="font-black text-gray-900 text-xl leading-tight">
                          {profile?.role === 'driver' ? booking.customerName : (booking.driverName || 'Partner')}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {profile?.role === 'customer' && booking.status === 'confirmed' && !booking.rated && (
                        <Button 
                          onClick={() => setRatingBooking(booking)}
                          variant="outline" 
                          className="p-4 rounded-2xl border-2 border-indigo-100 text-indigo-600 hover:bg-indigo-50 transition-all shadow-sm active:scale-95 h-auto"
                        >
                          <Star className="h-6 w-6" />
                        </Button>
                      )}
                      <Link href={`/chat/${booking.id}`} className="p-4 rounded-2xl bg-primary text-white hover:bg-primary/90 transition-all shadow-xl active:scale-95 block">
                        <MessageSquare className="h-6 w-6" />
                      </Link>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-dashed">
                    <div className="space-y-1">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">Ride ID</p>
                      <p className="font-bold text-gray-700">#{booking.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                    <div className="text-right space-y-1">
                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none">Vehicle</p>
                      <p className="font-bold text-gray-700">{booking.vehicleName || 'Standard'}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!ratingBooking} onOpenChange={(open) => !open && setRatingBooking(null)}>
        <DialogContent className="rounded-[2.5rem] border-none max-w-[340px] p-8">
          <DialogHeader className="text-center space-y-3">
            <div className="mx-auto w-16 h-16 bg-yellow-50 rounded-3xl flex items-center justify-center text-yellow-500 mb-2">
              <Star className="h-10 w-10 fill-current" />
            </div>
            <DialogTitle className="text-2xl font-black tracking-tight text-gray-900">Rate the Driver</DialogTitle>
            <p className="text-sm text-muted-foreground font-medium">How was your experience? Select a rating for {ratingBooking?.driverName}.</p>
          </DialogHeader>
          <div className="flex justify-center gap-2 py-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onClick={() => setSelectedRating(star)}
                className={`p-1 transition-all active:scale-90 ${selectedRating >= star ? 'text-yellow-400' : 'text-gray-200'}`}
              >
                <Star className={`h-10 w-10 ${selectedRating >= star ? 'fill-current' : ''}`} />
              </button>
            ))}
          </div>
          <DialogFooter className="sm:justify-center">
            <Button 
              disabled={selectedRating === 0 || isSubmittingRating}
              onClick={handleRateDriver}
              className="w-full h-14 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 transition-all"
            >
              {isSubmittingRating ? <Loader2 className="h-6 w-6 animate-spin" /> : 'Send Rating'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
