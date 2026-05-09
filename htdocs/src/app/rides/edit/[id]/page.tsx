
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser, useFirestore, useDoc, updateDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useRouter, useParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const rideSchema = z.object({
  vehicleName: z.string().min(2, 'Vehicle info required'),
  vehicleNumber: z.string().min(2, 'Vehicle number required'),
  startLocation: z.string().min(2, 'Start location required'),
  destination: z.string().min(2, 'Destination required'),
  availableSeats: z.coerce.number().min(1, 'At least 1 seat'),
  time: z.string().min(1, 'Time is required'),
  priceCredits: z.coerce.number().min(0, 'Price must be 0 or more'),
});

export default function EditRidePage() {
  const { id } = useParams();
  const rideId = Array.isArray(id) ? id[0] : id;
  const { user } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);

  const rideRef = useMemoFirebase(() => {
    if (!firestore || !rideId) return null;
    return doc(firestore, 'rides', rideId);
  }, [firestore, rideId]);

  const { data: ride, isLoading: isRideLoading } = useDoc(rideRef);

  const form = useForm<z.infer<typeof rideSchema>>({
    resolver: zodResolver(rideSchema),
    defaultValues: {
      vehicleName: '',
      vehicleNumber: '',
      startLocation: '',
      destination: '',
      availableSeats: 4,
      time: '',
      priceCredits: 50,
    },
  });

  useEffect(() => {
    if (ride) {
      form.reset({
        vehicleName: ride.vehicleName,
        vehicleNumber: ride.vehicleNumber,
        startLocation: ride.startLocation,
        destination: ride.destination,
        availableSeats: ride.availableSeats,
        time: ride.time,
        priceCredits: ride.priceCredits,
      });
    }
  }, [ride, form]);

  async function onSubmit(data: z.infer<typeof rideSchema>) {
    if (!user || !firestore || !rideId) return;
    setIsUpdating(true);
    try {
      const docRef = doc(firestore, 'rides', rideId);
      updateDocumentNonBlocking(docRef, data);

      toast({ title: 'Ride Updated!', description: 'Your changes have been saved successfully.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsUpdating(false);
    }
  }

  if (isRideLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 mt-6 pb-10">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" asChild className="rounded-full">
          <Link href="/dashboard">
            <ArrowLeft className="h-6 w-6" />
          </Link>
        </Button>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Update Ride</h1>
      </div>

      <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="startLocation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Start</FormLabel>
                      <FormControl><Input className="rounded-2xl bg-muted/30 border-none h-12" placeholder="Start City" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="destination"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Destination</FormLabel>
                      <FormControl><Input className="rounded-2xl bg-muted/30 border-none h-12" placeholder="Destination City" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="vehicleName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Vehicle Name</FormLabel>
                    <FormControl><Input className="rounded-2xl bg-muted/30 border-none h-12" placeholder="Maruti Swift" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="vehicleNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Vehicle Number</FormLabel>
                    <FormControl><Input className="rounded-2xl bg-muted/30 border-none h-12" placeholder="MH-15-AB-1234" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="availableSeats"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Seats</FormLabel>
                      <FormControl><Input type="number" className="rounded-2xl bg-muted/30 border-none h-12" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priceCredits"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Price</FormLabel>
                      <FormControl><Input type="number" className="rounded-2xl bg-muted/30 border-none h-12" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Time</FormLabel>
                    <FormControl><Input type="datetime-local" className="rounded-2xl bg-muted/30 border-none h-12" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-16 rounded-2xl text-lg font-black shadow-xl mt-4" disabled={isUpdating}>
                {isUpdating && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Save Changes
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
