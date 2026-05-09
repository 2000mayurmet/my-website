
'use client';

import { useUser, useDoc, useMemoFirebase, useFirestore, updateDocumentNonBlocking } from '@/firebase';
import { doc, collection, query, where } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Star, Heart, Car, Gift, Share2, RefreshCcw, LogOut, ChevronRight, ShieldCheck, Loader2, Ban, Mail, Fingerprint } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { useAuth, useCollection } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isAdminPromoting, setIsAdminPromoting] = useState(false);

  const MASTER_ADMIN_EMAIL = '2000mayurmet@gmail.com';

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: profile, isLoading: isProfileLoading } = useDoc(userDocRef);

  const ridesQuery = useMemoFirebase(() => {
    if (!firestore || !user?.uid || profile?.role !== 'driver') return null;
    return query(collection(firestore, 'rides'), where('driverId', '==', user.uid));
  }, [firestore, user?.uid, profile?.role]);

  const { data: rides } = useCollection(ridesQuery);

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
          description: 'Your account has been blocked.',
        });
      });
    }
  }, [user, isUserLoading, profile?.status, auth, router, toast]);

  const handleShareReferral = async () => {
    if (!profile?.referralCode) return;

    const shareUrl = window.location.origin;
    const shareText = `Start your journey with me on UrbanRide and get 50 credits! My code: ${profile.referralCode}. Register now: ${shareUrl}`;

    const shareData = {
      title: 'UrbanRide Referral',
      text: shareText,
      url: shareUrl,
    };

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareText);
        toast({
          title: 'Link Copied!',
          description: 'Referral message and link copied successfully.',
        });
      }
    } catch (err) {
      await navigator.clipboard.writeText(shareText);
      toast({
        title: 'Link Copied!',
        description: 'Referral message and link copied successfully.',
      });
    }
  };

  const promoteToAdmin = () => {
    if (!userDocRef || profile?.status === 'blocked') return;
    setIsAdminPromoting(true);
    updateDocumentNonBlocking(userDocRef, { role: 'admin' });
    toast({
      title: 'Admin Role Added',
      description: 'You are now Head Admin. Check the navigation bar.',
    });
    setTimeout(() => setIsAdminPromoting(false), 2000);
  };

  if (isUserLoading || isProfileLoading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (profile?.status === 'blocked') {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <Ban className="h-16 w-16 text-rose-500 animate-pulse" />
        <h2 className="text-2xl font-black text-gray-900">Your Account is Blocked</h2>
        <p className="text-muted-foreground font-bold">Logging out...</p>
      </div>
    );
  }

  if (!profile) return null;

  const displayRating = profile.rating ? profile.rating.toFixed(1) : '0.0';

  const stats = [
    { label: 'Credits', value: profile.credits || 0, icon: Star, color: 'orange' },
  ];

  if (profile.role === 'driver') {
    stats.push(
      { label: 'Rating', value: displayRating, icon: Heart, color: 'rose' },
      { label: 'Rides', value: rides?.length || 0, icon: Car, color: 'indigo' }
    );
  }

  return (
    <div className="space-y-10 max-w-lg mx-auto px-4 mt-6 pb-24">
      <h1 className="text-4xl font-black text-gray-900 tracking-tight">Profile</h1>

      <div className="flex flex-col items-center text-center gap-5">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-tr from-primary to-indigo-400 rounded-full blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
          <Avatar className="h-32 w-32 border-4 border-white shadow-2xl relative">
            <AvatarImage src={user?.photoURL || ''} />
            <AvatarFallback className="text-4xl font-black bg-primary text-primary-foreground">
              {profile.name[0]}
            </AvatarFallback>
          </Avatar>
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">{profile.name}</h2>
          
          <div className="flex flex-col gap-1 items-center">
            <div className="flex items-center gap-2 text-muted-foreground font-medium text-sm">
              <Mail className="h-4 w-4" />
              <span>{profile.email}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground font-mono text-[11px] bg-muted px-2 py-0.5 rounded-lg">
              <Fingerprint className="h-3 w-3" />
              <span>ID: {profile.id}</span>
            </div>
          </div>
        </div>
        <Badge variant="outline" className={`border-primary/20 px-6 py-2 rounded-full flex gap-2 font-black uppercase text-[10px] tracking-widest shadow-sm ${
          profile.role === 'admin' ? 'bg-rose-50 text-rose-600' : 'bg-primary/5 text-primary'
        }`}>
          {profile.role === 'admin' ? <ShieldCheck className="h-3.5 w-3.5" /> : <Car className="h-3.5 w-3.5" />}
          <span>{profile.role.toUpperCase()} PARTNER</span>
        </Badge>
      </div>

      <div className={`grid gap-4 ${stats.length === 1 ? 'grid-cols-1 max-w-[160px] mx-auto' : 'grid-cols-3'}`}>
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm bg-white rounded-3xl p-1">
            <CardContent className="p-5 flex flex-col items-center justify-center gap-2">
              <div className={`p-3 rounded-2xl bg-${stat.color}-50 text-${stat.color}-400`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div className="text-center">
                <span className="block text-xl font-black text-gray-900 leading-none">{stat.value}</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">{stat.label}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-gradient-to-br from-indigo-50 to-white border-none shadow-lg rounded-[2.5rem] overflow-hidden">
        <CardContent className="p-8 space-y-6">
          <div className="flex items-start gap-4">
            <div className="p-4 rounded-2xl bg-white shadow-md text-primary">
              <Gift className="h-8 w-8" />
            </div>
            <div>
              <p className="text-primary font-black text-xs uppercase tracking-widest mb-1">Invite & Earn 50 Credits</p>
              <h3 className="text-4xl font-black text-indigo-950 tracking-widest">{profile.referralCode}</h3>
            </div>
          </div>
          <Button 
            className="w-full bg-primary hover:bg-primary/90 text-white rounded-2xl h-16 flex gap-3 text-lg font-black shadow-xl transition-all"
            onClick={handleShareReferral}
          >
            <Share2 className="h-6 w-6" />
            Share Referral Link
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {profile.role !== 'admin' && profile.status !== 'blocked' && profile.email === MASTER_ADMIN_EMAIL && (
          <button 
            onClick={promoteToAdmin}
            disabled={isAdminPromoting}
            className="w-full flex items-center justify-between p-6 bg-rose-50 rounded-[2rem] shadow-sm hover:bg-rose-100 transition-all group"
          >
            <div className="flex items-center gap-5">
              <div className="p-3 rounded-2xl bg-white text-rose-500 shadow-sm group-hover:bg-rose-500 group-hover:text-white transition-all">
                {isAdminPromoting ? <Loader2 className="h-6 w-6 animate-spin" /> : <ShieldCheck className="h-6 w-6" />}
              </div>
              <span className="font-black text-rose-600 text-lg">Become Head Admin</span>
            </div>
            <ChevronRight className="h-6 w-6 text-rose-300" />
          </button>
        )}

        <button onClick={() => window.location.reload()} className="w-full flex items-center justify-between p-6 bg-white rounded-[2rem] shadow-sm hover:bg-muted/30 transition-all group">
          <div className="flex items-center gap-5">
            <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-500 group-hover:bg-primary group-hover:text-white transition-all">
              <RefreshCcw className="h-6 w-6" />
            </div>
            <span className="font-black text-gray-700 text-lg">Refresh Profile</span>
          </div>
          <ChevronRight className="h-6 w-6 text-gray-300" />
        </button>

        <button onClick={() => signOut(auth).then(() => router.push('/'))} className="w-full flex items-center justify-between p-6 bg-white rounded-[2rem] shadow-sm hover:bg-rose-50 transition-all group">
          <div className="flex items-center gap-5">
            <div className="p-3 rounded-2xl bg-rose-50 text-rose-500 group-hover:bg-rose-500 group-hover:text-white transition-all">
              <LogOut className="h-6 w-6" />
            </div>
            <span className="font-black text-rose-500 text-lg">Sign Out</span>
          </div>
          <ChevronRight className="h-6 w-6 text-gray-300" />
        </button>
      </div>
    </div>
  );
}
