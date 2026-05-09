import Image from 'next/image';
import type { Car as CarType } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Users, Cog } from 'lucide-react';

interface CarCardProps {
  car: CarType;
}

export function CarCard({ car }: CarCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden transition-all hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative aspect-[3/2] w-full">
          <Image
            src={car.imageUrl}
            alt={`${car.make} ${car.model}`}
            data-ai-hint={car.imageHint}
            fill
            className="object-cover"
          />
          <Badge
            variant={car.availability ? 'default' : 'destructive'}
            className="absolute top-3 right-3"
          >
            {car.availability ? 'Available' : 'Booked'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4">
        <div className="flex justify-between items-start">
            <div>
                 <CardTitle className="text-xl font-bold font-headline">
                    {car.make} {car.model}
                </CardTitle>
                <CardDescription>{car.year}</CardDescription>
            </div>
            <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <span className="font-semibold">{car.rating}</span>
            </div>
        </div>
        <div className="mt-4 flex items-center justify-start gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            <span>{car.seats} Seats</span>
          </div>
          <div className="flex items-center gap-2">
            <Cog className="w-4 h-4" />
            <span>{car.transmission}</span>
          </div>
           <div className="flex items-center gap-2">
            <Badge variant="outline">{car.type}</Badge>
          </div>
        </div>
      </CardContent>
      <CardFooter className="p-4 bg-muted/50 flex justify-between items-center">
        <div>
          <span className="text-2xl font-bold">${car.pricePerDay}</span>
          <span className="text-sm text-muted-foreground">/day</span>
        </div>
        <Button disabled={!car.availability}>Book Now</Button>
      </CardFooter>
    </Card>
  );
}
