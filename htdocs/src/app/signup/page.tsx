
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, collection, query, where, getDocs, updateDoc, increment } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

const signUpSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['driver', 'customer']),
  referralCode: z.string().optional(),
});

type SignUpFormValues = z.infer<typeof signUpSchema>;

export default function SignUpPage() {
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      password: '',
      role: 'customer',
      referralCode: '',
    },
  });

  async function onSubmit(data: SignUpFormValues) {
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;
      const myReferralCode = Math.random().toString(36).substring(2, 8).toUpperCase();

      let startingCredits = 0;
      if (data.referralCode) {
        const usersRef = collection(firestore, 'users');
        const q = query(usersRef, where('referralCode', '==', data.referralCode.toUpperCase()));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          const referrerDoc = querySnapshot.docs[0];
          await updateDoc(referrerDoc.ref, { credits: increment(50) });
          startingCredits = 50;
          toast({ title: 'Referral Applied!', description: 'You earned 50 credits.' });
        }
      }

      await updateProfile(user, { displayName: data.name });

      const userDocRef = doc(firestore, 'users', user.uid);
      setDocumentNonBlocking(userDocRef, {
        id: user.uid,
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: data.role,
        referralCode: myReferralCode,
        credits: startingCredits,
        referredBy: data.referralCode || null,
        status: 'active'
      }, { merge: true });

      toast({ title: 'Welcome to UrbanRide!', description: 'Your account has been created.' });
      router.push('/dashboard');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <Card className="w-full max-w-md border-none shadow-2xl rounded-[2.5rem] overflow-hidden">
        <CardHeader className="bg-primary text-white p-8">
          <CardTitle className="text-3xl font-black tracking-tight">Join UrbanRide</CardTitle>
          <CardDescription className="text-primary-foreground/80 font-medium">Create your account to start riding or driving.</CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Select Role</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex gap-4"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl><RadioGroupItem value="customer" /></FormControl>
                          <FormLabel className="font-bold">Customer</FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl><RadioGroupItem value="driver" /></FormControl>
                          <FormLabel className="font-bold">Driver</FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Full Name</FormLabel>
                    <FormControl><Input className="rounded-2xl h-12 bg-slate-50 border-none px-6 font-bold" placeholder="John Doe" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Email</FormLabel>
                    <FormControl><Input className="rounded-2xl h-12 bg-slate-50 border-none px-6 font-bold" type="email" placeholder="john@example.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Phone</FormLabel>
                    <FormControl><Input className="rounded-2xl h-12 bg-slate-50 border-none px-6 font-bold" placeholder="+91 92098 91091" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Password</FormLabel>
                    <FormControl><Input className="rounded-2xl h-12 bg-slate-50 border-none px-6 font-bold" type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="referralCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black uppercase text-[10px] tracking-widest text-muted-foreground ml-1">Referral Code (Optional)</FormLabel>
                    <FormControl><Input className="rounded-2xl h-12 bg-slate-50 border-none px-6 font-bold" placeholder="ABCDEF" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-16 rounded-2xl text-lg font-black shadow-xl shadow-primary/20 mt-4" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                Sign Up
              </Button>
            </form>
          </Form>
          <div className="mt-8 text-center text-sm font-bold text-muted-foreground">
            Already have an account? <Link href="/login" className="text-primary underline underline-offset-4 decoration-2">Log in</Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
