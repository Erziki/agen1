"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Calendar, Users, Check, X } from 'lucide-react'
import type { TripOffer } from "@/lib/travel-api"
import { translations, type Language } from "@/lib/travel-i18n"

interface TripDetailsModalProps {
  trip: TripOffer | null
  isOpen: boolean
  onClose: () => void
  onBook: (trip: TripOffer) => void
  language: Language
}

export default function TripDetailsModal({ trip, isOpen, onClose, onBook, language }: TripDetailsModalProps) {
  const t = translations[language]
  if (!trip) return null

  const spotsLeft = trip.maxParticipants - trip.currentBookings

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{trip.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Image */}
          <div className="relative h-64 rounded-lg overflow-hidden">
            <img src={trip.image || "/placeholder.svg"} alt={trip.title} className="w-full h-full object-cover" />
          </div>

          {/* Quick Info */}
          <div className="grid grid-cols-3 gap-4">
            <Card className="border-0 bg-gradient-to-br from-sky-50 to-blue-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin size={18} className="text-sky-600" />
                  <span className="text-sm text-muted-foreground">{t.offers.price}</span>
                </div>
                <div className="text-2xl font-bold text-sky-600">{trip.price} MAD</div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar size={18} className="text-blue-600" />
                  <span className="text-sm text-muted-foreground">{t.offers.duration}</span>
                </div>
                <div className="text-2xl font-bold text-blue-600">{trip.duration}</div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-gradient-to-br from-indigo-50 to-purple-50">
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 mb-2">
                  <Users size={18} className="text-indigo-600" />
                  <span className="text-sm text-muted-foreground">{t.tripDetails.spotsLeft}</span>
                </div>
                <div className="text-2xl font-bold text-indigo-600">{spotsLeft}</div>
              </CardContent>
            </Card>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-lg font-semibold mb-2">Description</h3>
            <p className="text-muted-foreground leading-relaxed">{trip.description}</p>
          </div>

          {/* What's Included */}
          <div>
            <h3 className="text-lg font-semibold mb-4">{t.tripDetails.includes}</h3>
            <div className="grid grid-cols-2 gap-3">
              {trip.includes.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm">
                  <Check size={18} className="text-green-600 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Itinerary */}
          <div>
            <h3 className="text-lg font-semibold mb-4">{t.tripDetails.itinerary}</h3>
            <div className="space-y-3">
              {trip.itinerary.map((item, idx) => (
                <Card key={idx} className="border-0 bg-gradient-to-r from-sky-50 to-blue-50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">
                      {t.tripDetails.day} {item.day}: {item.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    {item.description}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3 pt-4">
            <Button onClick={onClose} variant="outline" className="flex-1 border-2">
              {t.tripDetails.close}
            </Button>
            <Button onClick={() => onBook(trip)} className="flex-1 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white">
              {t.tripDetails.book}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
