
'use client';

import { useCollection, useMemoFirebase, useFirestore, useUser, addDocumentNonBlocking, useDoc } from '@/firebase';
import { collection, query, where, doc } from 'firebase/firestore';
import { useState, useRef, useEffect, use } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, ChevronLeft, User } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: bookingId } = use(params);
  const { user } = useUser();
  const firestore = useFirestore();
  const [message, setMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const bookingRef = useMemoFirebase(() => (firestore && user) ? doc(firestore, 'bookings', bookingId) : null, [firestore, bookingId, user]);
  const { data: booking, isLoading: isBookingLoading } = useDoc(bookingRef);

  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !bookingId || !user) return null;
    return query(
      collection(firestore, 'messages'),
      where('bookingId', '==', bookingId)
    );
  }, [firestore, bookingId, user]);

  const { data: rawMessages, isLoading: isMessagesLoading } = useCollection(messagesQuery);

  const messages = rawMessages ? [...rawMessages].sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  ) : null;

  useEffect(() => {
    if (messages && messages.length > 0) {
      scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim() || !user || !firestore) return;

    const messagesRef = collection(firestore, 'messages');
    addDocumentNonBlocking(messagesRef, {
      bookingId,
      senderId: user.uid,
      senderName: user.displayName || 'User',
      text: message.trim(),
      timestamp: new Date().toISOString(),
    });
    setMessage('');
  }

  if (isBookingLoading) return (
    <div className="space-y-4 max-w-lg mx-auto p-4">
      <Skeleton className="h-12 w-full rounded-2xl" />
      <Skeleton className="h-[400px] w-full rounded-[2.5rem]" />
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] max-w-lg mx-auto bg-slate-50 overflow-hidden shadow-2xl rounded-[2.5rem] mt-4 border border-slate-100">
      <div className="p-5 border-b bg-white flex items-center gap-4 shadow-sm z-10">
        <Button variant="ghost" size="icon" asChild className="h-10 w-10 rounded-full hover:bg-slate-100">
          <Link href="/chat"><ChevronLeft className="h-6 w-6 text-slate-600" /></Link>
        </Button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-black text-slate-800 leading-tight">
              {booking?.driverId === user?.uid ? booking?.customerName : (booking?.driverName || 'Partner')}
            </h2>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">#{bookingId.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-3 relative">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://picsum.photos/seed/chat/800/800')] bg-repeat" />
        
        {isMessagesLoading && !messages ? (
          <div className="h-full flex items-center justify-center">
            <Loader2 className="h-10 w-10 animate-spin text-primary/40" />
          </div>
        ) : !messages || messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-2">
            <div className="p-4 bg-white rounded-3xl shadow-sm">
              <Send className="h-8 w-8 opacity-20" />
            </div>
            <p className="font-bold text-sm">Start a conversation!</p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMe = msg.senderId === user?.uid;
            const prevMsg = index > 0 ? messages[index - 1] : null;
            const isSameSender = prevMsg?.senderId === msg.senderId;

            return (
              <div key={msg.id} className={cn(
                "flex flex-col",
                isMe ? 'items-end' : 'items-start',
                isSameSender ? 'mt-1' : 'mt-4'
              )}>
                {!isSameSender && (
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 px-2">
                    {isMe ? 'You' : (msg.senderName || 'Partner')}
                  </span>
                )}
                <div className={cn(
                  "max-w-[85%] px-4 py-3 shadow-md relative",
                  isMe 
                    ? 'bg-primary text-white rounded-[20px] rounded-tr-none' 
                    : 'bg-white text-slate-800 border-none rounded-[20px] rounded-tl-none'
                )}>
                  <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                  <p className={cn(
                    "text-[9px] mt-1 font-bold text-right",
                    isMe ? 'text-white/70' : 'text-slate-400'
                  )}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 bg-white border-t flex gap-3 items-center">
        <Input 
          placeholder="Type your message..." 
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="rounded-2xl h-14 bg-slate-50 border-none focus-visible:ring-primary focus-visible:ring-2 px-6 font-medium"
        />
        <Button 
          type="submit" 
          size="icon" 
          className="rounded-2xl h-14 w-14 shrink-0 shadow-xl shadow-primary/20 active:scale-95 transition-all" 
          disabled={!message.trim()}
        >
          <Send className="h-6 w-6" />
        </Button>
      </form>
    </div>
  );
}
