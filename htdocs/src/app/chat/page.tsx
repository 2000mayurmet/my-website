
'use client';

import { useCollection, useMemoFirebase, useFirestore, useUser, useDoc } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2, ChevronRight, MessageCircle, Bell, Clock, User } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';

export default function AlertsListPage() {
  const { user } = useUser();
  const firestore = useFirestore();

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

  if (isLoading) return (
    <div className="flex items-center justify-center py-24">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  );

  return (
    <div className="space-y-8 max-w-lg mx-auto px-4 mt-6 pb-10">
      <div className="flex justify-between items-end px-1">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Alerts</h1>
          <p className="text-sm text-muted-foreground font-bold mt-1">Messages and Updates</p>
        </div>
        {bookings && bookings.length > 0 && (
          <Badge className="bg-primary/10 text-primary border-none font-black text-[10px] uppercase tracking-widest px-3 py-1 rounded-full">
            {bookings.length} Active
          </Badge>
        )}
      </div>
      
      {!bookings || bookings.length === 0 ? (
        <div className="p-16 text-center bg-muted/10 border-2 border-dashed rounded-[2.5rem] mt-8 flex flex-col items-center gap-6">
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <Bell className="h-12 w-12 text-muted-foreground opacity-50" />
          </div>
          <p className="text-muted-foreground font-black text-lg">No alerts yet.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {bookings.map((booking, index) => (
            <Link key={booking.id} href={`/chat/${booking.id}`}>
              <Card className={`hover:bg-primary/5 transition-all cursor-pointer border-none shadow-sm rounded-[2.2rem] group overflow-hidden bg-white p-1 ${index === 0 ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-inner relative">
                      <User className="h-7 w-7" />
                      {index === 0 && (
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                        </span>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-black text-gray-900 text-lg">
                          {profile?.role === 'driver' ? booking.customerName : (booking.driverName || 'Partner')}
                        </p>
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">
                          Ride #{booking.id.slice(0, 8).toUpperCase()} • {booking.vehicleName || 'Chat Now'}
                        </p>
                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-primary/60">
                          <Clock className="h-3 w-3" />
                          {new Date(booking.bookingDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-6 w-6 text-gray-300 group-hover:text-primary transition-colors" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
