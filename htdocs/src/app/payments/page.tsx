
'use client';

import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wallet, ArrowDownLeft, Clock, Loader2, CreditCard, Percent, IndianRupee } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function PaymentsPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
    if (profile && profile.role !== 'driver') {
      router.replace('/dashboard');
    }
  }, [user, isUserLoading, profile, router]);

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-lg mx-auto px-4 mt-6 pb-24">
      <div className="flex justify-between items-end px-1">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Payments</h1>
          <p className="text-sm text-muted-foreground font-bold mt-1">Your earnings and history</p>
        </div>
        <div className="p-3 bg-primary/10 rounded-2xl text-primary">
          <Wallet className="h-6 w-6" />
        </div>
      </div>

      <Card className="border-none shadow-2xl bg-primary text-primary-foreground rounded-[2.5rem] overflow-hidden relative">
        <div className="absolute -bottom-6 -right-6 opacity-10">
          <CreditCard className="h-40 w-40 rotate-12" />
        </div>
        <CardHeader className="pb-2">
          <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Total Earnings</p>
          <CardTitle className="text-5xl font-black">₹{profile?.credits || 0}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <Button className="w-full h-16 rounded-2xl font-black text-lg bg-white text-primary hover:bg-slate-50 shadow-xl shadow-black/10 transition-transform active:scale-95">
            <IndianRupee className="mr-2 h-6 w-6" /> Pay Now
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="border-none shadow-sm rounded-3xl bg-white p-5">
           <div className="flex flex-col gap-2">
              <div className="p-2 w-fit rounded-xl bg-orange-50 text-orange-500">
                <Percent className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Brokerage</p>
                <p className="text-xl font-black text-gray-900">₹0</p>
              </div>
           </div>
        </Card>
        <Card className="border-none shadow-sm rounded-3xl bg-white p-5">
           <div className="flex flex-col gap-2">
              <div className="p-2 w-fit rounded-xl bg-green-50 text-green-500">
                <ArrowDownLeft className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest leading-none mb-1">Received</p>
                <p className="text-xl font-black text-gray-900">₹{profile?.credits || 0}</p>
              </div>
           </div>
        </Card>
      </div>

      <section className="space-y-5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">History</h2>
          <Badge variant="outline" className="rounded-full font-black text-[9px] uppercase tracking-widest border-slate-200">
            Recent Transactions
          </Badge>
        </div>
        
        <div className="grid gap-4">
          <div className="p-16 text-center bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center gap-6">
            <div className="rounded-3xl bg-slate-50 p-8 shadow-inner">
              <Clock className="h-12 w-12 text-slate-300" />
            </div>
            <div className="space-y-1">
              <p className="text-slate-400 font-black text-lg">No history yet.</p>
              <p className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">All your transactions will appear here</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
