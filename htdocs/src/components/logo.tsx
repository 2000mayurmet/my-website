
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group flex items-center gap-3 outline-none transition-transform active:scale-95",
        className
      )}
    >
      <div className="relative">
        <div className="absolute -inset-1.5 bg-primary/20 rounded-2xl blur-sm group-hover:bg-primary/30 transition-all"></div>
        <div className="relative h-10 w-10 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/30 overflow-hidden">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-white"
          >
            <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1 .4-1 1v12c0 .6.4 1 1 1h8" />
            <circle cx="7.5" cy="18.5" r="2.5" />
            <circle cx="17.5" cy="18.5" r="2.5" />
          </svg>
          <div className="absolute top-0 right-0 h-4 w-4 bg-white/20 blur-sm translate-x-2 -translate-y-2 rotate-45" />
        </div>
      </div>
      <div className="flex flex-col">
        <span className="text-xl font-black tracking-tighter text-gray-900 leading-none">
          UrbanRide
        </span>
        <span className="text-[8px] font-black uppercase tracking-[0.3em] text-primary/60 leading-none mt-1">
          Systems
        </span>
      </div>
    </Link>
  );
}
