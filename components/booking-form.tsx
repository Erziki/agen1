"use client"

import { useState } from "react"
import { X } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { tripAPI, type TripOffer } from "@/lib/travel-api"
import { translations } from "@/lib/travel-i18n"

interface BookingFormProps {
  trip: TripOffer
  onClose: () => void
  onSuccess: () => void
}

export default function BookingForm({ trip, onClose, onSuccess }: BookingFormProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    guests: "1",
    startDate: trip.startDate,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const t = translations.ar

  const totalPrice = parseInt(formData.guests) * trip.price

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelect>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      if (!formData.fullName || !formData.email || !formData.phone) {
        setError("يرجى ملء جميع الحقول المطلوبة")
        setLoading(false)
        return
      }

      const currentTrip = await tripAPI.getTripById(trip.id)
      if (!currentTrip || currentTrip.availableSpots < parseInt(formData.guests)) {
        setError(`آسف، المتاح الآن فقط ${currentTrip?.availableSpots || 0} أماكن`)
        setLoading(false)
        return
      }

      await tripAPI.createBooking({
        tripId: trip.id,
        tripTitle: trip.title,
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        guests: parseInt(formData.guests),
        startDate: formData.startDate,
        totalPrice,
        status: "pending",
      })

      setLoading(false)
      onSuccess()
    } catch (err) {
      setError("حدث خطأ أثناء الحجز. يرجى المحاولة مرة أخرى.")
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 rtl">
      <Card className="w-full max-w-md border-0 shadow-2xl rounded-2xl">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-2xl">{t.booking.title}</CardTitle>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition"
          >
            <X size={24} />
          </button>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.booking.fullName}
              </label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-600 focus:border-transparent outline-none"
                placeholder="أدخل اسمك الكامل"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.booking.email}
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-600 focus:border-transparent outline-none"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.booking.phone}
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-600 focus:border-transparent outline-none"
                placeholder="+212 6XX XXX XXX"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t.booking.guests}
              </label>
              <select
                name="guests"
                value={formData.guests}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-600 focus:border-transparent outline-none"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                ))}
              </select>
            </div>

            {/* Add available spots display */}
            <div className="bg-gradient-to-r from-sky-50 to-blue-50 p-4 rounded-lg mb-4">
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-700 font-semibold">الأماكن المتاحة:</span>
                <span className={`text-lg font-bold ${trip.availableSpots > 0 ? "text-green-600" : "text-red-600"}`}>
                  {trip.availableSpots} من {trip.maxParticipants}
                </span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700">{t.booking.totalPrice}:</span>
                <span className="text-2xl font-bold text-sky-600">{totalPrice} MAD</span>
              </div>
              <p className="text-xs text-gray-600">{formData.guests} × {trip.price} MAD</p>
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="flex-1"
              >
                {t.booking.cancel}
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white"
              >
                {loading ? "جاري الحجز..." : t.booking.confirmBooking}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
