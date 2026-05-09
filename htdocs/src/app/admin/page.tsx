
'use client';

import { useCollection, useFirestore, useUser, useMemoFirebase, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Loader2, Users, Car, Calendar, ShieldCheck, Search, Lock, LogIn, Trash2, Ban, UserCheck, Mail, Phone, UserCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

export default function AdminPanelPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const usersQuery = useMemoFirebase(() => (firestore && user) ? query(collection(firestore, 'users')) : null, [firestore, user]);
  const ridesQuery = useMemoFirebase(() => (firestore && user) ? query(collection(firestore, 'rides'), orderBy('time', 'desc')) : null, [firestore, user]);
  const bookingsQuery = useMemoFirebase(() => (firestore && user) ? query(collection(firestore, 'bookings'), orderBy('bookingDate', 'desc')) : null, [firestore, user]);

  const { data: allUsers, isLoading: isUsersLoading } = useCollection(usersQuery);
  const { data: allRides, isLoading: isRidesLoading } = useCollection(ridesQuery);
  const { data: allBookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminId === 'head.admin@urbanride.system' && adminPassword === 'Admin@Secure#9988!!') {
      setIsAdminAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Incorrect Admin ID or Password!');
    }
  };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (!firestore) return;
    const isConfirmed = window.confirm(`Are you sure you want to delete ${userName} (ID: ${userId}) permanently?`);
    if (isConfirmed) {
      const userRef = doc(firestore, 'users', userId);
      deleteDocumentNonBlocking(userRef);
      toast({ title: 'User Deleted', description: 'User has been successfully removed from the system.' });
    }
  };

  const handleToggleBlockUser = (userId: string, currentStatus: string) => {
    if (!firestore) return;
    const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked';
    const userRef = doc(firestore, 'users', userId);
    updateDocumentNonBlocking(userRef, { status: newStatus });
    toast({
      title: newStatus === 'blocked' ? 'User Blocked' : 'User Unblocked',
      description: `User has been successfully ${newStatus === 'blocked' ? 'blocked' : 'unblocked'}.`,
    });
  };

  if (isUserLoading) return <div className="flex items-center justify-center py-24"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>;

  if (!isAdminAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] px-4">
        <Card className="w-full max-w-md border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white">
          <CardHeader className="bg-primary text-white p-8 text-center space-y-2">
            <div className="mx-auto w-16 h-16 bg-white/20 rounded-3xl flex items-center justify-center mb-2"><Lock className="h-8 w-8 text-white" /></div>
            <CardTitle className="text-3xl font-black tracking-tight">Head Admin Login</CardTitle>
            <p className="text-primary-foreground/80 font-medium">UrbanRide authorized personnel only</p>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Admin ID</label>
                <Input type="email" placeholder="••••••••••••" className="rounded-2xl h-14 bg-slate-50 border-none px-6 font-bold" value={adminId} onChange={(e) => setAdminId(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Password</label>
                <Input type="password" placeholder="••••••••" className="rounded-2xl h-14 bg-slate-50 border-none px-6 font-bold" value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} required />
              </div>
              {loginError && <p className="text-rose-500 text-xs font-bold text-center">{loginError}</p>}
              <Button type="submit" className="w-full h-14 rounded-2xl text-lg font-black shadow-xl shadow-primary/20 mt-4"><LogIn className="mr-2 h-5 w-5" /> Login</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredDrivers = allUsers?.filter(u => u.role === 'driver' && (u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || u.phone?.includes(searchTerm)));
  const filteredCustomers = allUsers?.filter(u => u.role === 'customer' && (u.name?.toLowerCase().includes(searchTerm.toLowerCase()) || u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || u.phone?.includes(searchTerm)));
  
  const UserTable = ({ users, roleLabel }: { users: any[] | undefined, roleLabel: string }) => (
    <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
      <Table>
        <TableHeader className="bg-muted/30">
          <TableRow>
            <TableHead className="font-black uppercase text-[9px] tracking-widest">ID</TableHead>
            <TableHead className="font-black uppercase text-[9px] tracking-widest">Name</TableHead>
            <TableHead className="font-black uppercase text-[9px] tracking-widest">Contact Info</TableHead>
            <TableHead className="font-black uppercase text-[9px] tracking-widest">Status</TableHead>
            <TableHead className="font-black uppercase text-[9px] tracking-widest text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isUsersLoading ? (
            <TableRow><TableCell colSpan={5} className="text-center py-10"><Loader2 className="h-6 w-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
          ) : users?.length === 0 ? (
            <TableRow><TableCell colSpan={5} className="text-center py-10 text-muted-foreground font-bold">No {roleLabel} found.</TableCell></TableRow>
          ) : users?.map((u) => (
            <TableRow key={u.id} className={`hover:bg-muted/5 transition-colors ${u.status === 'blocked' ? 'opacity-60 grayscale bg-slate-50' : ''}`}>
              <TableCell className="font-mono text-[9px] text-muted-foreground">{u.id.slice(0, 8)}</TableCell>
              <TableCell className="font-bold">{u.name}</TableCell>
              <TableCell className="text-[10px] font-medium text-muted-foreground">
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-1"><Mail className="h-3 w-3 opacity-50" />{u.email}</div>
                  <div className="flex items-center gap-1"><Phone className="h-3 w-3 opacity-50" />{u.phone || 'N/A'}</div>
                </div>
              </TableCell>
              <TableCell>
                <Badge className={`rounded-full px-2 py-0 h-4 font-black uppercase text-[8px] tracking-widest border-none ${u.status === 'blocked' ? 'bg-orange-500 text-white' : 'bg-emerald-500 text-white'}`}>
                  {u.status || 'active'}
                </Badge>
              </TableCell>
              <TableCell className="flex justify-center gap-2">
                <button onClick={() => handleToggleBlockUser(u.id, u.status || 'active')} className={`rounded-xl h-8 w-8 p-0 flex items-center justify-center border-2 transition-all active:scale-95 ${u.status === 'blocked' ? 'border-emerald-100 text-emerald-600 hover:bg-emerald-50' : 'border-orange-100 text-orange-600 hover:bg-orange-50'}`}>
                  {u.status === 'blocked' ? <UserCheck className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                </button>
                <button onClick={() => handleDeleteUser(u.id, u.name)} className="rounded-xl h-8 w-8 p-0 flex items-center justify-center border-2 border-rose-100 text-rose-600 hover:bg-rose-50 transition-all active:scale-95">
                  <Trash2 className="h-4 w-4" />
                </button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );

  return (
    <div className="space-y-8 max-w-6xl mx-auto px-4 mt-6 pb-24">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight flex items-center gap-3"><ShieldCheck className="h-10 w-10 text-primary" />Head Admin</h1>
          <p className="text-sm text-muted-foreground font-bold mt-1">UrbanRide System Management</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setIsAdminAuthenticated(false)} className="rounded-full text-[10px] font-black uppercase tracking-widest">Logout</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-none shadow-sm rounded-3xl bg-white p-5 flex flex-col items-center justify-center gap-2 text-center">
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-500"><Car className="h-6 w-6" /></div>
          <div><span className="block text-xl font-black">{allUsers?.filter(u => u.role === 'driver').length || 0}</span><span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Drivers</span></div>
        </Card>
        <Card className="border-none shadow-sm rounded-3xl bg-white p-5 flex flex-col items-center justify-center gap-2 text-center">
          <div className="p-3 rounded-2xl bg-green-50 text-green-500"><UserCircle className="h-6 w-6" /></div>
          <div><span className="block text-xl font-black">{allUsers?.filter(u => u.role === 'customer').length || 0}</span><span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Customers</span></div>
        </Card>
        <Card className="border-none shadow-sm rounded-3xl bg-white p-5 flex flex-col items-center justify-center gap-2 text-center">
          <div className="p-3 rounded-2xl bg-blue-50 text-blue-500"><Calendar className="h-6 w-6" /></div>
          <div><span className="block text-xl font-black">{allBookings?.length || 0}</span><span className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Total Bookings</span></div>
        </Card>
      </div>

      <div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input className="pl-12 h-12 rounded-2xl border-none shadow-sm bg-white font-bold" placeholder="Search by name, email, or phone..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>

      <Tabs defaultValue="drivers" className="space-y-6">
        <TabsList className="bg-muted/50 p-1 rounded-2xl h-14 w-full justify-start gap-2 overflow-x-auto">
          <TabsTrigger value="drivers" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-11 px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Drivers</TabsTrigger>
          <TabsTrigger value="customers" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-11 px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Customers</TabsTrigger>
          <TabsTrigger value="rides" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-11 px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Active Rides</TabsTrigger>
          <TabsTrigger value="bookings" className="rounded-xl font-black uppercase text-[10px] tracking-widest h-11 px-6 data-[state=active]:bg-white data-[state=active]:shadow-sm">Bookings</TabsTrigger>
        </TabsList>

        <TabsContent value="drivers"><UserTable users={filteredDrivers} roleLabel="Drivers" /></TabsContent>
        <TabsContent value="customers"><UserTable users={filteredCustomers} roleLabel="Customers" /></TabsContent>
        
        <TabsContent value="rides">
          <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-black uppercase text-[9px] tracking-widest">Driver</TableHead>
                  <TableHead className="font-black uppercase text-[9px] tracking-widest">Route</TableHead>
                  <TableHead className="font-black uppercase text-[9px] tracking-widest">Price</TableHead>
                  <TableHead className="font-black uppercase text-[9px] tracking-widest">Seats</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allRides?.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-10 font-bold text-muted-foreground">No active rides found.</TableCell></TableRow>
                ) : allRides?.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell className="font-bold">{r.driverName}</TableCell>
                    <TableCell className="text-xs font-medium">{r.startLocation} → {r.destination}</TableCell>
                    <TableCell className="font-black text-indigo-600">₹{r.priceCredits}</TableCell>
                    <TableCell className="font-bold">{r.availableSeats}/{r.totalSeats}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="bookings">
          <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="font-black uppercase text-[9px] tracking-widest">Customer</TableHead>
                  <TableHead className="font-black uppercase text-[9px] tracking-widest">Driver</TableHead>
                  <TableHead className="font-black uppercase text-[9px] tracking-widest">Date</TableHead>
                  <TableHead className="font-black uppercase text-[9px] tracking-widest">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allBookings?.length === 0 ? (
                  <TableRow><TableCell colSpan={4} className="text-center py-10 font-bold text-muted-foreground">No bookings found.</TableCell></TableRow>
                ) : allBookings?.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-bold">{b.customerName}</TableCell>
                    <TableCell className="font-medium">{b.driverName}</TableCell>
                    <TableCell className="text-[10px] font-bold text-muted-foreground">{new Date(b.bookingDate).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Badge className={`rounded-full px-2 py-0 h-4 font-black uppercase text-[8px] tracking-widest border-none ${b.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                        {b.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
