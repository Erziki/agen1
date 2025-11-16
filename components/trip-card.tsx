"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Star, MapPin, Calendar, Users } from 'lucide-react'
import { Button } from "@/components/ui/button"
import type { TripOffer } from "@/lib/travel-api"
import { translations } from "@/lib/travel-i18n"
import Link from "next/link"

interface TripCardProps {
  trip: TripOffer
}

export default function TripCard({ trip }: TripCardProps) {
  const t = translations.ar
  const spotsLeft = trip.maxParticipants - trip.currentBookings
  const discountPercent = trip.originalPrice ? Math.round(((trip.originalPrice - trip.price) / trip.originalPrice) * 100) : 0

  return (
    <Link href={`/trip/${trip.id}`}>
      <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 hover:scale-105 bg-white border-0 h-full flex flex-col cursor-pointer">
        <div className="relative h-64 overflow-hidden bg-gradient-to-br from-sky-200 to-blue-200">
          <img
            src={trip.image || "/placeholder.svg"}
            alt={trip.title}
            className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
          />
          {discountPercent > 0 && (
            <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full font-bold text-sm">
              -{discountPercent}%
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-4">
            <div className="flex items-center gap-2 text-white">
              <Star size={16} className="fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{trip.rating.toFixed(1)}</span>
              <span className="text-sm">({trip.reviews})</span>
            </div>
          </div>
        </div>

        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-lg font-bold text-foreground line-clamp-2">{trip.title}</h3>
              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                <MapPin size={14} />
                {trip.destination}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex-1 pb-4">
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{trip.description}</p>

          <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar size={14} />
              <span>{trip.duration}</span>
            </div>
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users size={14} />
              <span>{spotsLeft}</span>
            </div>
          </div>

          <div className="bg-gradient-to-r from-sky-50 to-blue-50 rounded-lg p-3 mb-4">
            <div className="flex items-baseline gap-1">
              <span className="text-xs text-muted-foreground">{t.offers.price}</span>
              <span className="text-2xl font-bold text-sky-600">{trip.price}</span>
              <span className="text-xs text-muted-foreground">MAD</span>
              {trip.originalPrice && (
                <span className="text-sm text-muted-foreground line-through mr-2">{trip.originalPrice}</span>
              )}
            </div>
            <span className="text-xs text-muted-foreground">{t.offers.perPerson}</span>
          </div>

          <Button className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white">
            {t.offers.bookNow}
          </Button>
        </CardContent>
      </Card>
    </Link>
  )
}
