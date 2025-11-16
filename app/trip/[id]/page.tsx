"use client"

import { useEffect, useState, use } from "react"
import { useRouter } from 'next/navigation'
import Link from "next/link"
import { ArrowRight, MapPin, Calendar, Users, Check, Phone, Mail, ChevronDown, Plane } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { tripAPI, type TripOffer, type Booking } from "@/lib/travel-api"
import { translations } from "@/lib/travel-i18n"
import BookingForm from "@/components/booking-form"

interface TripPageProps {
  params: Promise<{
    id: string
  }>
}

export default function TripPage({ params }: TripPageProps) {
  const router = useRouter()
  const resolvedParams = use(params)
  const [trip, setTrip] = useState<TripOffer | null>(null)
  const [loading, setLoading] = useState(true)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [activeTab, setActiveTab] = useState("priceInfo")
  const t = translations.ar

  useEffect(() => {
    const loadTrip = async () => {
      const tripId = parseInt(resolvedParams.id, 10)
      const tripData = await tripAPI.getTripById(tripId)
      setTrip(tripData)
      setLoading(false)
    }
    loadTrip()
  }, [resolvedParams.id])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">جاري التحميل...</div>
      </div>
    )
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50 flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">لم يتم العثور على الرحلة</h1>
        <Link href="/">
          <Button className="bg-gradient-to-r from-sky-600 to-blue-600">العودة للرئيسية</Button>
        </Link>
      </div>
    )
  }

  const spotsLeft = trip.maxParticipants - trip.currentBookings
  const discountPercent = trip.originalPrice ? Math.round(((trip.originalPrice - trip.price) / trip.originalPrice) * 100) : 0

  return (
    <div className="rtl min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-50">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-md">
        <div className="px-4 py-4 max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-r from-sky-600 to-blue-600 rounded-xl flex items-center justify-center">
                <Plane className="text-white" size={24} />
              </div>
              <div>
                <div className="text-xl font-bold bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
                  الرائد للسياحة
                </div>
                <div className="text-xs text-gray-500">Arraid Travel</div>
              </div>
            </div>

            {/* Back Button */}
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition">
              <ArrowRight size={24} className="text-sky-600" />
              <span className="font-semibold text-gray-700 hidden sm:inline">{t.tripDetails.backToOffers}</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="h-20"></div>

      <main className="px-4 py-12 md:py-20 max-w-7xl mx-auto">
        {/* Hero Image */}
        <div className="relative h-96 md:h-[500px] rounded-3xl overflow-hidden mb-12 shadow-2xl">
          <img
            src={trip.image || "/placeholder.svg"}
            alt={trip.title}
            className="w-full h-full object-cover"
          />
          {discountPercent > 0 && (
            <div className="absolute top-6 right-6 bg-red-500 text-white px-4 py-2 rounded-full font-bold text-lg shadow-lg">
              -{discountPercent}%
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Title & Overview */}
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">{trip.title}</h1>
              <div className="flex items-center gap-2 text-gray-600 mb-4">
                <MapPin size={20} />
                <span className="text-lg">{trip.destination}</span>
              </div>
              <p className="text-lg text-gray-700 leading-relaxed">{trip.description}</p>
            </div>

            {/* Quick Stats */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border-0 bg-gradient-to-br from-sky-50 to-blue-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Calendar size={20} className="text-sky-600" />
                    <span className="text-sm text-gray-600">{t.offers.duration}</span>
                  </div>
                  <div className="text-3xl font-bold text-sky-600">{trip.duration}</div>
                </CardContent>
              </Card>

              <Card className="border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Users size={20} className="text-blue-600" />
                    <span className="text-sm text-gray-600">{t.tripDetails.spotsLeft}</span>
                  </div>
                  <div className="text-3xl font-bold text-blue-600">{spotsLeft}</div>
                </CardContent>
              </Card>

              <Card className="border-0 bg-gradient-to-br from-indigo-50 to-purple-50">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm text-gray-600">{t.offers.rating}</span>
                  </div>
                  <div className="text-3xl font-bold text-indigo-600">{trip.rating.toFixed(1)} ⭐</div>
                  <span className="text-xs text-gray-500">({trip.reviews})</span>
                </CardContent>
              </Card>
            </div>

            <div className="mt-12">
              <div className="flex gap-2 mb-8 flex-wrap overflow-x-auto pb-2">
                {[
                  { id: "priceInfo", label: t.tripDetails.tabs.priceInfo },
                  { id: "highlights", label: t.tripDetails.tabs.highlights },
                  { id: "dayByDay", label: t.tripDetails.tabs.dayByDay },
                  { id: "accommodation", label: t.tripDetails.tabs.accommodation },
                  { id: "photos", label: t.tripDetails.tabs.photos },
                  { id: "practical", label: t.tripDetails.tabs.practical },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
                      activeTab === tab.id
                        ? "bg-gradient-to-r from-sky-600 to-blue-600 text-white shadow-lg"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <div className="space-y-6">
                {/* Price Information Tab */}
                {activeTab === "priceInfo" && (
                  <Card className="border-0 bg-white shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-2xl">{t.tripDetails.tabs.priceInfo}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <span className="text-gray-600">{t.offers.price}</span>
                          <div className="text-4xl font-bold text-sky-600 mt-2">{trip.price}</div>
                          <span className="text-sm text-gray-600">MAD {t.offers.perPerson}</span>
                        </div>
                        {trip.originalPrice && (
                          <div>
                            <span className="text-gray-600">السعر الأصلي</span>
                            <div className="text-2xl font-semibold text-gray-400 line-through mt-2">{trip.originalPrice} MAD</div>
                            <span className="text-sm text-green-600">توفير: {trip.originalPrice - trip.price} MAD</span>
                          </div>
                        )}
                      </div>
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-gray-700"><span className="font-semibold">الحد الأقصى للمشاركين:</span> {trip.maxParticipants} أشخاص</p>
                        <p className="text-gray-700 mt-2"><span className="font-semibold">الأماكن المتبقية:</span> {spotsLeft} أماكن</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Highlights Tab */}
                {activeTab === "highlights" && (
                  <Card className="border-0 bg-white shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-2xl">{t.tripDetails.tabs.highlights}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {trip.highlights?.map((highlight, idx) => (
                          <div key={idx} className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                            <span className="text-2xl text-yellow-500">⭐</span>
                            <span className="text-gray-700">{highlight}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Day by Day Tab */}
                {activeTab === "dayByDay" && (
                  <Card className="border-0 bg-white shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-2xl">{t.tripDetails.tabs.dayByDay}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {trip.itinerary.map((item, idx) => (
                          <Card key={idx} className="border-0 bg-gradient-to-r from-sky-50 to-blue-50 hover:shadow-md transition-shadow">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-lg">
                                {t.tripDetails.day} {item.day}: {item.title}
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="text-gray-700">
                              {item.description}
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Accommodation Tab */}
                {activeTab === "accommodation" && (
                  <Card className="border-0 bg-white shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-2xl">{t.tripDetails.tabs.accommodation}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h3 className="text-xl font-semibold text-sky-600 mb-2">{trip.accommodation}</h3>
                        <p className="text-gray-700">{trip.accommodationDetails}</p>
                      </div>
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">تشمل الإقامة:</h4>
                        <ul className="space-y-2">
                          <li className="flex items-center gap-2">
                            <Check size={20} className="text-green-600" />
                            <span className="text-gray-700">أسرة مريحة</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check size={20} className="text-green-600" />
                            <span className="text-gray-700">حمام خاص</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check size={20} className="text-green-600" />
                            <span className="text-gray-700">وجبات يومية</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Check size={20} className="text-green-600" />
                            <span className="text-gray-700">خدمة صباحية</span>
                          </li>
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Photos Tab */}
                {activeTab === "photos" && (
                  <Card className="border-0 bg-white shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-2xl">{t.tripDetails.tabs.photos}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid md:grid-cols-2 gap-4">
                        {trip.photos?.map((photo, idx) => (
                          <div key={idx} className="rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-shadow">
                            <img src={photo || "/placeholder.svg"} alt={`صورة ${idx + 1}`} className="w-full h-64 object-cover" />
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Practical Information Tab */}
                {activeTab === "practical" && (
                  <Card className="border-0 bg-white shadow-lg">
                    <CardHeader>
                      <CardTitle className="text-2xl">{t.tripDetails.tabs.practical}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {trip.practicalInfo && (
                        <>
                          {trip.practicalInfo.bestTime && (
                            <div className="border-b pb-4">
                              <h4 className="font-semibold text-gray-900 mb-2">{t.tripDetails.practicalLabels.bestTime}</h4>
                              <p className="text-gray-700">{trip.practicalInfo.bestTime}</p>
                            </div>
                          )}
                          {trip.practicalInfo.whatToBring && (
                            <div className="border-b pb-4">
                              <h4 className="font-semibold text-gray-900 mb-2">{t.tripDetails.practicalLabels.whatToBring}</h4>
                              <ul className="space-y-2">
                                {trip.practicalInfo.whatToBring.map((item, idx) => (
                                  <li key={idx} className="flex items-center gap-2 text-gray-700">
                                    <span className="text-blue-600">✓</span>
                                    {item}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {trip.practicalInfo.language && (
                            <div className="border-b pb-4">
                              <h4 className="font-semibold text-gray-900 mb-2">{t.tripDetails.practicalLabels.language}</h4>
                              <p className="text-gray-700">{trip.practicalInfo.language}</p>
                            </div>
                          )}
                          {trip.practicalInfo.currency && (
                            <div className="border-b pb-4">
                              <h4 className="font-semibold text-gray-900 mb-2">{t.tripDetails.practicalLabels.currency}</h4>
                              <p className="text-gray-700">{trip.practicalInfo.currency}</p>
                            </div>
                          )}
                          {trip.practicalInfo.visa && (
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-2">{t.tripDetails.practicalLabels.visa}</h4>
                              <p className="text-gray-700">{trip.practicalInfo.visa}</p>
                            </div>
                          )}
                        </>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* What's Included */}
            <div>
              <h2 className="text-2xl font-bold mb-6">{t.tripDetails.includes}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {trip.includes.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                    <Check size={20} className="text-green-600 flex-shrink-0" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="border-0 bg-white shadow-lg sticky top-24 rounded-2xl">
              <CardHeader className="pb-4">
                <div className="space-y-3">
                  <div>
                    <span className="text-sm text-gray-600">{t.offers.price}</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-sky-600">{trip.price}</span>
                      <span className="text-sm text-gray-600">MAD</span>
                    </div>
                    {trip.originalPrice && (
                      <span className="text-sm text-gray-500 line-through">{trip.originalPrice} MAD</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">{t.offers.perPerson}</p>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">{spotsLeft}</span> من <span className="font-semibold">{trip.maxParticipants}</span> {t.tripDetails.spotsLeft}
                  </p>
                </div>

                <Button
                  onClick={() => setShowBookingForm(true)}
                  className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white py-6 text-lg"
                >
                  {t.tripDetails.book}
                </Button>

                <div className="pt-4 border-t space-y-3">
                  <div className="flex items-center gap-3">
                    <Phone size={18} className="text-gray-600" />
                    <span className="text-sm text-gray-700">+212 5XX XXX XXX</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail size={18} className="text-gray-600" />
                    <span className="text-sm text-gray-700">info@arraid.travel</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Booking Form Modal */}
      {showBookingForm && (
        <BookingForm
          trip={trip}
          onClose={() => setShowBookingForm(false)}
          onSuccess={() => {
            setShowBookingForm(false)
            router.push("/")
          }}
        />
      )}
    </div>
  )
}
