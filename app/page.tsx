"use client"

import { useState, useEffect } from "react"
import { Menu, X, MapPin, Phone, Mail, Plane, Star, ArrowRight } from 'lucide-react'
import { Button } from "@/components/ui/button"
import TripCard from "@/components/trip-card"
import ImageCarousel from "@/components/image-carousel"
import ContactForm from "@/components/contact-form"
import { tripAPI, type TripOffer } from "@/lib/travel-api"
import { translations } from "@/lib/travel-i18n"
import Link from "next/link"

export default function HomePage() {
  const [trips, setTrips] = useState<TripOffer[]>([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<"tangier" | "tetouan" | "all">("all")
  const [galleryImages, setGalleryImages] = useState<{
    id: string
    url: string
    tripName: string
    description: string
    uploadedAt: string
  }[]>([])
  const [showGalleryModal, setShowGalleryModal] = useState(false)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const t = translations.ar

  useEffect(() => {
    document.documentElement.dir = "rtl"
  }, [])

  useEffect(() => {
    const loadTrips = async () => {
      await tripAPI.initializeSampleTrips()
      const data = await tripAPI.getTrips()
      setTrips(data)
    }
    loadTrips()
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem("previousTripsImages")
    if (saved) {
      setGalleryImages(JSON.parse(saved))
    }
  }, [])

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
      setMobileMenuOpen(false)
    }
  }

  const heroBgImages = [
    "/sahara-desert-camel-camp-sunset.jpg",
    "/blue-city-chefchaouen-narrow-streets.jpg",
    "/essaouira-coastal-city-beach-morocco.jpg",
  ]

  const filteredTrips = selectedLocation === "all" 
    ? trips 
    : trips.filter(trip => trip.location === selectedLocation)

  return (
    <div className="rtl">
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-white/80 backdrop-blur-xl shadow-sm" : "bg-transparent"
        }`}
      >
        <div className="px-4 py-3 max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            {/* Logo - Minimalist */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-gradient-to-br from-sky-600 to-sky-700 rounded-lg flex items-center justify-center group-hover:shadow-lg transition-all">
                <Plane className="text-white" size={20} />
              </div>
              <div className="hidden sm:block">
                <div className="text-lg font-bold text-foreground">الرائد</div>
                <div className="text-xs text-muted-foreground">Arraid</div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              <button onClick={() => scrollToSection("home")} className="text-sm font-medium text-foreground hover:text-sky-600 transition-colors">
                {t.nav.home}
              </button>
              <button onClick={() => scrollToSection("offers")} className="text-sm font-medium text-foreground hover:text-sky-600 transition-colors">
                {t.nav.offers}
              </button>
              <button onClick={() => scrollToSection("gallery")} className="text-sm font-medium text-foreground hover:text-sky-600 transition-colors">
                {t.nav.gallery}
              </button>
              <button onClick={() => scrollToSection("contact")} className="text-sm font-medium text-foreground hover:text-sky-600 transition-colors">
                {t.nav.contact}
              </button>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2 md:gap-4">
              <Link href="/admin">
                <Button size="sm" className="hidden md:flex bg-sky-600 hover:bg-sky-700 text-white">
                  {t.admin.title}
                </Button>
              </Link>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 pb-4 space-y-3 animate-in slide-in-from-top-5 duration-300">
              <button onClick={() => scrollToSection("home")} className="block w-full text-right py-2 text-sm font-medium hover:text-sky-600 transition-colors">
                {t.nav.home}
              </button>
              <button onClick={() => scrollToSection("offers")} className="block w-full text-right py-2 text-sm font-medium hover:text-sky-600 transition-colors">
                {t.nav.offers}
              </button>
              <button onClick={() => scrollToSection("gallery")} className="block w-full text-right py-2 text-sm font-medium hover:text-sky-600 transition-colors">
                {t.nav.gallery}
              </button>
              <button onClick={() => scrollToSection("contact")} className="block w-full text-right py-2 text-sm font-medium hover:text-sky-600 transition-colors">
                {t.nav.contact}
              </button>
              <Link href="/admin" className="block">
                <Button size="sm" className="w-full bg-sky-600 hover:bg-sky-700 text-white">
                  {t.admin.title}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </header>

      <div className="h-16"></div>

      <section id="home" className="relative h-[600px] md:h-[700px] flex items-center justify-center overflow-hidden">
        <ImageCarousel images={heroBgImages} autoPlay={true} interval={5000} />
        
        <div className="absolute inset-0 bg-black/40 z-10"></div>
        
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="max-w-4xl mx-auto px-4 text-center text-white">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white font-medium text-sm border border-white/30">
                <Star size={16} className="fill-white" />
                تجارب سفر فاخرة
              </div>
              
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold leading-tight text-balance">
                اكتشف المغرب
              </h1>
              
              <p className="text-lg md:text-2xl max-w-2xl mx-auto leading-relaxed text-white/90">
                رحلات منسقة بعناية عبر الصحراء والمدن والشواطئ. كل تجربة مصممة لخلق ذكريات لا تنسى.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <Button
                  onClick={() => scrollToSection("offers")}
                  size="lg"
                  className="bg-sky-600 hover:bg-sky-700 text-white h-12 text-base font-medium shadow-lg hover:shadow-xl transition-all group"
                >
                  احجز الآن
                  <ArrowRight size={18} className="mr-2 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => scrollToSection("offers")}
                  className="h-12 text-base font-medium bg-white/90 hover:bg-white text-sky-600 transition-colors"
                >
                  استكشف العروض
                </Button>
              </div>

              <div className="flex items-center justify-center gap-6 pt-4 text-white/90 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <span>أكثر من 500 رحلة</span>
                </div>
                <span>✓ موثوق منذ 2020</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="offers" className="px-4 py-20 md:py-32 bg-slate-50">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-sky-100/60 rounded-full text-sky-700 font-medium text-xs md:text-sm mb-4 backdrop-blur-sm">
              ✨ اختيار خاص
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">أحدث عروضنا</h2>
            <p className="text-lg text-muted-foreground">اختر من مجموعة مختارة من الرحلات المذهلة</p>
          </div>

          <div className="flex justify-start gap-3 mb-12 flex-wrap">
            <Button
              onClick={() => setSelectedLocation("all")}
              className={`px-5 py-2 rounded-full font-medium transition-all ${
                selectedLocation === "all"
                  ? "bg-sky-600 text-white shadow-md"
                  : "bg-white text-foreground border border-gray-200 hover:border-sky-300 hover:bg-sky-50"
              }`}
            >
              جميع العروض
            </Button>
            <Button
              onClick={() => setSelectedLocation("tangier")}
              className={`px-5 py-2 rounded-full font-medium transition-all ${
                selectedLocation === "tangier"
                  ? "bg-sky-600 text-white shadow-md"
                  : "bg-white text-foreground border border-gray-200 hover:border-sky-300 hover:bg-sky-50"
              }`}
            >
              طنجة
            </Button>
            <Button
              onClick={() => setSelectedLocation("tetouan")}
              className={`px-5 py-2 rounded-full font-medium transition-all ${
                selectedLocation === "tetouan"
                  ? "bg-sky-600 text-white shadow-md"
                  : "bg-white text-foreground border border-gray-200 hover:border-sky-300 hover:bg-sky-50"
              }`}
            >
              تطوان
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTrips.length > 0 ? (
              filteredTrips.map((trip) => <TripCard key={trip.id} trip={trip} />)
            ) : (
              <div className="col-span-full text-center py-16">
                <p className="text-muted-foreground text-lg">لا توجد عروض متاحة حالياً</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="gallery" className="px-4 py-20 md:py-32 bg-white">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">معرض الصور</h2>
            <p className="text-lg text-muted-foreground">تصفح صور من رحلاتنا السابقة</p>
          </div>

          {galleryImages.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryImages.map((image, idx) => (
                <div
                  key={image.id}
                  onClick={() => {
                    setSelectedImageIndex(idx)
                    setShowGalleryModal(true)
                  }}
                  className="cursor-pointer group"
                >
                  <div className="relative overflow-hidden rounded-2xl h-64">
                    <img
                      src={image.url || "/placeholder.svg"}
                      alt={image.tripName}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors flex items-end p-4">
                      <div className="text-white">
                        <h3 className="font-bold text-lg">{image.tripName}</h3>
                        <p className="text-sm text-white/80">{image.description}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">لم يتم إضافة صور بعد</p>
            </div>
          )}
        </div>
      </section>

      {showGalleryModal && galleryImages.length > 0 && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setShowGalleryModal(false)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            {/* Image Display */}
            <div className="relative w-full h-[500px] bg-gray-900 overflow-hidden">
              <img
                src={galleryImages[selectedImageIndex]?.url || "/placeholder.svg"}
                alt={galleryImages[selectedImageIndex]?.tripName}
                className="w-full h-full object-contain"
              />
              
              {/* Previous Button */}
              <button
                onClick={() => setSelectedImageIndex((prev) => prev === 0 ? galleryImages.length - 1 : prev - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full transition"
              >
                ←
              </button>

              {/* Next Button */}
              <button
                onClick={() => setSelectedImageIndex((prev) => prev === galleryImages.length - 1 ? 0 : prev + 1)}
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full transition"
              >
                →
              </button>

              {/* Close Button */}
              <button
                onClick={() => setShowGalleryModal(false)}
                className="absolute top-4 right-4 bg-white/20 hover:bg-white/40 text-white p-2 rounded-full transition"
              >
                <X size={24} />
              </button>

              {/* Counter */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 text-white px-4 py-2 rounded-full text-sm">
                {selectedImageIndex + 1} / {galleryImages.length}
              </div>
            </div>

            {/* Image Info */}
            <div className="p-6 border-t">
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {galleryImages[selectedImageIndex]?.tripName}
              </h3>
              <p className="text-gray-700 mb-2">
                {galleryImages[selectedImageIndex]?.description}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(galleryImages[selectedImageIndex]?.uploadedAt).toLocaleDateString("en-US")}
              </p>
            </div>

            {/* Thumbnail Navigation */}
            <div className="px-6 pb-6 flex gap-2 overflow-x-auto">
              {galleryImages.map((image, idx) => (
                <button
                  key={image.id}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition ${
                    selectedImageIndex === idx ? "border-sky-600" : "border-gray-200"
                  }`}
                >
                  <img
                    src={image.url || "/placeholder.svg"}
                    alt={image.tripName}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <section className="px-4 py-20 md:py-32 bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="mx-auto max-w-4xl">
          <div className="mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">{t.contact.title}</h2>
            <p className="text-lg text-muted-foreground">{t.contact.subtitle}</p>
          </div>

          <div className="mb-12">
            <ContactForm />
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <MapPin className="w-8 h-8 text-sky-600 mb-4" />
              <h3 className="font-bold text-lg mb-2 text-foreground">الموقع</h3>
              <p className="text-muted-foreground">مراكش، المغرب</p>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <Phone className="w-8 h-8 text-sky-600 mb-4" />
              <h3 className="font-bold text-lg mb-2 text-foreground">الهاتف</h3>
              <p className="text-muted-foreground" dir="ltr">+212 5XX XXX XXX</p>
            </div>
            <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
              <Mail className="w-8 h-8 text-sky-600 mb-4" />
              <h3 className="font-bold text-lg mb-2 text-foreground">البريد الإلكتروني</h3>
              <p className="text-muted-foreground" dir="ltr">info@arraid.travel</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950 text-white px-4 py-16 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-sky-600 rounded-lg flex items-center justify-center">
                  <Plane className="text-white" size={16} />
                </div>
                <span className="font-bold text-lg">الرائد</span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">
                تجارب سفر فاخرة وآمنة وموثوقة
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">روابط سريعة</h4>
              <nav className="space-y-3 flex flex-col">
                <button onClick={() => scrollToSection("offers")} className="text-slate-400 hover:text-white transition text-sm">
                  العروض
                </button>
                <button onClick={() => scrollToSection("gallery")} className="text-slate-400 hover:text-white transition text-sm">
                  المعرض
                </button>
                <button onClick={() => scrollToSection("contact")} className="text-slate-400 hover:text-white transition text-sm">
                  تواصل معنا
                </button>
              </nav>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">الشركة</h4>
              <nav className="space-y-3 flex flex-col text-sm">
                <a href="#" className="text-slate-400 hover:text-white transition">عن الرائد</a>
                <a href="#" className="text-slate-400 hover:text-white transition">الشروط والأحكام</a>
              </nav>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-white">تابعنا</h4>
              <div className="space-y-3 flex flex-col text-sm">
                <a href="#" className="text-slate-400 hover:text-white transition">Instagram</a>
                <a href="#" className="text-slate-400 hover:text-white transition">Facebook</a>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-400 text-sm">© 2025 الرائد للسياحة. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
