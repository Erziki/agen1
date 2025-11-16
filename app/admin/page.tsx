"use client"

import { useState, useEffect } from "react"
import { Menu, X, LogOut, Plus, Trash2, Edit2, Save, Mail, BookOpen, Check, Upload, ImageIcon } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { tripAPI, type TripOffer, type Booking, type Message } from "@/lib/travel-api"
import { translations } from "@/lib/travel-i18n"
import Link from "next/link"
import AdminLogin from "@/components/admin-login"
import { compressImage } from "@/lib/image-compress"

type ActiveTab = "trips" | "bookings" | "messages" | "gallery"

interface Notification {
  type: "success" | "error" | "info"
  message: string
  id: string
}

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [activeTab, setActiveTab] = useState<ActiveTab>("trips")
  const [trips, setTrips] = useState<TripOffer[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [previousTripsImages, setPreviousTripsImages] = useState<{
    id: string
    url: string
    tripName: string
    description: string
    uploadedAt: string
  }[]>([])
  const [editingImageId, setEditingImageId] = useState<string | null>(null)
  const [editFormData, setEditFormData] = useState({ tripName: "", description: "" })
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    destination: "",
    description: "",
    price: 0,
    originalPrice: 0,
    duration: 0,
    startDate: "",
    endDate: "",
    image: "",
    imageFile: null as File | null,
    maxParticipants: 20,
    location: "tangier" as "tangier" | "tetouan",
    includes: "",
    highlights: "",
    accommodation: "",
    accommodationDetails: "",
    whatToBring: "",
    language: "",
    currency: "",
    visa: "",
    itineraryDays: [
      { day: 1, title: "", description: "" },
      { day: 2, title: "", description: "" },
      { day: 3, title: "", description: "" },
      { day: 4, title: "", description: "" },
    ],
    photoFiles: [] as File[],
  })

  const [notifications, setNotifications] = useState<Notification[]>([])
  const [tripSaveStatus, setTripSaveStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [tripSaveMessage, setTripSaveMessage] = useState("")
  const [gallerySaveStatus, setGallerySaveStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [gallerySaveMessage, setGallerySaveMessage] = useState("")

  const t = translations.ar

  useEffect(() => {
    document.documentElement.dir = "rtl"
  }, [])

  useEffect(() => {
    const savedLoginState = localStorage.getItem("adminLoggedIn")
    if (savedLoginState === "true") {
      setIsLoggedIn(true)
    }
  }, [])

  useEffect(() => {
    if (isLoggedIn) {
      localStorage.setItem("adminLoggedIn", "true")
      loadAllData()
    }
  }, [isLoggedIn])

  useEffect(() => {
    const saved = localStorage.getItem("previousTripsImages")
    if (saved) {
      setPreviousTripsImages(JSON.parse(saved))
    }
  }, [])

  const showNotification = (type: "success" | "error" | "info", message: string) => {
    const id = Date.now().toString()
    setNotifications(prev => [...prev, { type, message, id }])
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id))
    }, 5000)
  }

  const loadAllData = async () => {
    const tripsData = await tripAPI.getTrips()
    const bookingsData = await tripAPI.getBookings()
    const messagesData = await tripAPI.getMessages()
    setTrips(tripsData)
    setBookings(bookingsData)
    setMessages(messagesData)
  }

  const calculateDaysBetweenDates = (startDate: string, endDate: string): number => {
    if (!startDate || !endDate) return 0
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
    return diffDays
  }

  const handleDateChange = (startDate: string, endDate: string) => {
    const dayCount = calculateDaysBetweenDates(startDate, endDate)
    const newItinerary = Array.from({ length: dayCount }, (_, i) => ({
      day: i + 1,
      title: formData.itineraryDays[i]?.title || "",
      description: formData.itineraryDays[i]?.description || "",
    }))
    setFormData({
      ...formData,
      startDate,
      endDate,
      duration: dayCount,
      itineraryDays: newItinerary
    })
  }

  const handleAddNew = () => {
    setEditingId(null)
    setFormData({
      title: "",
      destination: "",
      description: "",
      price: 0,
      originalPrice: 0,
      duration: 0,
      startDate: "",
      endDate: "",
      image: "",
      imageFile: null,
      maxParticipants: 20,
      location: "tangier",
      includes: "",
      highlights: "",
      accommodation: "",
      accommodationDetails: "",
      whatToBring: "",
      language: "",
      currency: "",
      visa: "",
      itineraryDays: [
        { day: 1, title: "", description: "" },
        { day: 2, title: "", description: "" },
        { day: 3, title: "", description: "" },
        { day: 4, title: "", description: "" },
      ],
      photoFiles: [],
    })
    setShowForm(true)
  }

  const handleEdit = (trip: TripOffer) => {
    setEditingId(trip.id)
    setFormData({
      title: trip.title,
      destination: trip.destination,
      description: trip.description,
      price: trip.price,
      originalPrice: trip.originalPrice || 0,
      duration: trip.duration,
      startDate: trip.startDate,
      endDate: trip.endDate,
      image: trip.image,
      imageFile: null,
      maxParticipants: trip.maxParticipants,
      location: trip.location,
      includes: trip.includes.join(", "),
      highlights: trip.highlights?.join(", ") || "",
      accommodation: trip.accommodation || "",
      accommodationDetails: trip.accommodationDetails || "",
      whatToBring: trip.practicalInfo?.whatToBring?.join(", ") || "",
      language: trip.practicalInfo?.language || "",
      currency: trip.practicalInfo?.currency || "",
      visa: trip.practicalInfo?.visa || "",
      itineraryDays: trip.itinerary || [],
      photoFiles: [],
    })
    setShowForm(true)
  }

  const handleDelete = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذه الرحلة؟")) {
      try {
        console.log('[v0] Deleting trip ID:', id)
        await tripAPI.deleteTrip(id)
        await loadAllData()
        showNotification("success", "✅ تم حذف الرحلة بنجاح!")
      } catch (error: any) {
        const errorMessage = error?.message || String(error)
        showNotification("error", `❌ فشل حذف الرحلة: ${errorMessage}`)
        console.error('[v0] Delete error:', error)
      }
    }
  }

  const handleDeleteBooking = async (id: number) => {
    if (confirm("هل تريد حذف هذا الحجز؟")) {
      try {
        await tripAPI.deleteBooking(id)
        await loadAllData()
        showNotification("success", "✅ تم حذف الحجز بنجاح!")
      } catch (error: any) {
        const errorMessage = error?.message || String(error)
        showNotification("error", `❌ فشل حذف الحجز: ${errorMessage}`)
      }
    }
  }

  const handleConfirmBooking = async (id: number) => {
    try {
      await tripAPI.updateBookingStatus(id, "confirmed")
      await loadAllData()
      showNotification("success", "✅ تم تأكيد الحجز بنجاح!")
    } catch (error: any) {
      const errorMessage = error?.message || String(error)
      showNotification("error", `❌ فشل تأكيد الحجز: ${errorMessage}`)
    }
  }

  const handleDeleteMessage = async (id: number) => {
    if (confirm("هل تريد حذف هذه الرسالة؟")) {
      try {
        await tripAPI.deleteMessage(id)
        await loadAllData()
        showNotification("success", "✅ تم حذف الرسالة بنجاح!")
      } catch (error: any) {
        const errorMessage = error?.message || String(error)
        showNotification("error", `❌ فشل حذف الرسالة: ${errorMessage}`)
      }
    }
  }

  const handleUploadPreviousTripImage = async (file: File, tripName: string, description: string) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const imageUrl = e.target?.result as string
      const newImage = {
        id: Date.now().toString(),
        url: imageUrl,
        tripName,
        description,
        uploadedAt: new Date().toISOString()
      }
      const updatedImages = [...previousTripsImages, newImage]
      setPreviousTripsImages(updatedImages)
      localStorage.setItem("previousTripsImages", JSON.stringify(updatedImages))
    }
    reader.readAsDataURL(file)
  }

  const handleDeletePreviousTripImage = (id: string) => {
    try {
      const updatedImages = previousTripsImages.filter((img) => img.id !== id)
      setPreviousTripsImages(updatedImages)
      localStorage.setItem("previousTripsImages", JSON.stringify(updatedImages))
      showNotification("success", "✅ تم حذف الصورة بنجاح!")
    } catch (error) {
      showNotification("error", "❌ فشل حذف الصورة")
    }
  }

  const handleEditGalleryImage = (image: any) => {
    setEditingImageId(image.id)
    setEditFormData({
      tripName: image.tripName,
      description: image.description
    })
  }

  const handleSaveGalleryImage = (imageId: string) => {
    try {
      setGallerySaveStatus("loading")
      setGallerySaveMessage("جاري حفظ التعديلات...")
      
      const updatedImages = previousTripsImages.map((img) =>
        img.id === imageId
          ? { ...img, tripName: editFormData.tripName, description: editFormData.description }
          : img
      )
      setPreviousTripsImages(updatedImages)
      localStorage.setItem("previousTripsImages", JSON.stringify(updatedImages))
      setEditingImageId(null)
      setEditFormData({ tripName: "", description: "" })
      
      setGallerySaveStatus("success")
      setGallerySaveMessage("✅ تم حفظ الصورة بنجاح!")
      showNotification("success", "✅ تم تحديث الصورة بنجاح!")
      setTimeout(() => setGallerySaveStatus("idle"), 3000)
    } catch (error: any) {
      console.error("[v0] Error saving gallery image:", error)
      setGallerySaveStatus("error")
      setGallerySaveMessage("❌ فشل حفظ الصورة")
      setTimeout(() => setGallerySaveStatus("idle"), 3000)
    }
  }

  const handleCancelEditGalleryImage = () => {
    setEditingImageId(null)
    setEditFormData({ tripName: "", description: "" })
  }

  const saveTrip = async (imageUrl: string, includes: string[]) => {
    try {
      setTripSaveStatus("loading")
      setTripSaveMessage("جاري الحفظ...")
      
      const highlights = formData.highlights.split(",").map((i) => i.trim()).filter(Boolean)
      const whatToBring = formData.whatToBring.split(",").map((i) => i.trim()).filter(Boolean)

      const photos: string[] = [imageUrl]
      for (const file of formData.photoFiles) {
        const photoUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader()
          reader.onload = (e) => resolve(e.target?.result as string)
          reader.readAsDataURL(file)
        })
        photos.push(photoUrl)
      }

      const tripDataToSave = {
        title: formData.title,
        destination: formData.destination,
        description: formData.description,
        price: formData.price,
        originalPrice: formData.originalPrice,
        duration: formData.duration,
        startDate: formData.startDate,
        endDate: formData.endDate,
        image: imageUrl,
        maxParticipants: formData.maxParticipants,
        location: formData.location,
        includes,
        highlights,
        accommodation: formData.accommodation,
        accommodationDetails: formData.accommodationDetails,
        practicalInfo: {
          whatToBring,
          language: formData.language,
          currency: formData.currency,
          visa: formData.visa,
        },
        itinerary: formData.itineraryDays.filter((day) => day.title || day.description),
        photos: photos.length > 1 ? photos : [imageUrl],
        rating: 4.8,
        reviews: 0,
        currentBookings: 0,
        status: "active",
      }

      console.log('[v0] About to save trip:', tripDataToSave.title)

      if (editingId) {
        console.log('[v0] Updating existing trip with ID:', editingId)
        await tripAPI.updateTrip(editingId, tripDataToSave)
      } else {
        console.log('[v0] Creating new trip')
        await tripAPI.createTrip(tripDataToSave)
      }

      setShowForm(false)
      await loadAllData()
      setTripSaveStatus("success")
      setTripSaveMessage("✅ تم حفظ الرحلة بنجاح!")
      showNotification("success", "✅ تم حفظ الرحلة بنجاح!")
      setTimeout(() => setTripSaveStatus("idle"), 3000)
      
    } catch (error: any) {
      console.error("[v0] Error saving trip:", error)
      const errorMessage = error?.message || String(error)
      setTripSaveStatus("error")
      setTripSaveMessage(`❌ فشل الحفظ: ${errorMessage.substring(0, 100)}`)
      showNotification("error", `❌ فشل حفظ الرحلة: ${errorMessage}`)
      setTimeout(() => setTripSaveStatus("idle"), 5000)
    }
  }

  const handleSave = async () => {
    try {
      setTripSaveStatus("loading")
      setTripSaveMessage("جاري التحقق من البيانات...")
      
      // Validation
      if (!formData.title?.trim()) {
        setTripSaveStatus("error")
        setTripSaveMessage("❌ يرجى إدخال عنوان الرحلة")
        setTimeout(() => setTripSaveStatus("idle"), 3000)
        return
      }
      if (!formData.destination?.trim()) {
        setTripSaveStatus("error")
        setTripSaveMessage("❌ يرجى إدخال الوجهة")
        setTimeout(() => setTripSaveStatus("idle"), 3000)
        return
      }
      if (!formData.price || formData.price <= 0) {
        setTripSaveStatus("error")
        setTripSaveMessage("❌ يرجى إدخال سعر صحيح")
        setTimeout(() => setTripSaveStatus("idle"), 3000)
        return
      }
      if (!formData.startDate) {
        setTripSaveStatus("error")
        setTripSaveMessage("❌ يرجى اختيار تاريخ البداية")
        setTimeout(() => setTripSaveStatus("idle"), 3000)
        return
      }
      if (!formData.endDate) {
        setTripSaveStatus("error")
        setTripSaveMessage("❌ يرجى اختيار تاريخ النهاية")
        setTimeout(() => setTripSaveStatus("idle"), 3000)
        return
      }

      console.log('[v0] Form validation passed, proceeding to save')

      let imageUrl = formData.image

      if (formData.imageFile) {
        setTripSaveMessage("جاري ضغط الصورة...")
        console.log('[v0] Compressing image file, original size:', formData.imageFile.size, 'bytes')
        try {
          imageUrl = await compressImage(formData.imageFile, 1200, 800, 0.75)
          console.log('[v0] Image compressed successfully')
        } catch (err) {
          console.error('[v0] Image compression failed, trying standard conversion:', err)
          // Fallback to direct conversion if compression fails
          imageUrl = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = (e) => {
              const result = e.target?.result as string
              console.log('[v0] Image converted (no compression), size:', result.length)
              resolve(result)
            }
            reader.onerror = () => reject(new Error("Failed to read image file"))
            reader.readAsDataURL(formData.imageFile)
          })
        }
      }

      await saveTrip(imageUrl, formData.includes.split(",").map((i) => i.trim()).filter(Boolean))
    } catch (error: any) {
      console.error("[v0] Error in handleSave:", error)
      const errorMessage = error?.message || String(error)
      setTripSaveStatus("error")
      setTripSaveMessage(`❌ خطأ: ${errorMessage.substring(0, 80)}`)
      setTimeout(() => setTripSaveStatus("idle"), 5000)
    }
  }

  if (!isLoggedIn) {
    return <AdminLogin setIsLoggedIn={() => setIsLoggedIn(true)} />
  }

  const totalBookings = bookings.length
  const pendingBookings = bookings.filter(b => b.status === "pending").length
  const totalMessages = messages.length

  return (
    <div className="rtl">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-md border-b">
        <div className="px-4 py-4 max-w-7xl mx-auto">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-sky-600 to-blue-600 bg-clip-text text-transparent">
              الرائد للسياحة - الإدارة
            </h1>

            <div className="flex items-center gap-3">
              <Link href="/">
                <Button variant="outline" className="border-2">
                  الرئيسية
                </Button>
              </Link>

              <Button
                onClick={() => {
                  setIsLoggedIn(false)
                  localStorage.removeItem("adminLoggedIn")
                }}
                className="bg-red-500 hover:bg-red-600 text-white flex items-center gap-2"
              >
                <LogOut size={18} />
                <span className="hidden md:inline">{t.admin.logout}</span>
              </Button>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="h-20"></div>

      <div className="fixed top-24 left-4 right-4 z-40 pointer-events-none space-y-2">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={`p-4 rounded-lg shadow-lg pointer-events-auto animate-in slide-in-from-top-4 duration-300 ${
              notification.type === "success"
                ? "bg-green-500 text-white"
                : notification.type === "error"
                ? "bg-red-500 text-white"
                : "bg-blue-500 text-white"
            }`}
          >
            {notification.message}
          </div>
        ))}
      </div>

      <main className="px-4 py-8 max-w-7xl mx-auto">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-sky-50 to-blue-50 border-0">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-sky-600">{trips.length}</div>
              <p className="text-muted-foreground">إجمالي الرحلات</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-0">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-blue-600">{totalBookings}</div>
              <p className="text-muted-foreground">إجمالي الحجوزات</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-indigo-50 to-purple-50 border-0">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-indigo-600">{pendingBookings}</div>
              <p className="text-muted-foreground">حجوزات قيد الانتظار</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-0">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-purple-600">{totalMessages}</div>
              <p className="text-muted-foreground">الرسائل الجديدة</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b overflow-x-auto">
          <button
            onClick={() => setActiveTab("trips")}
            className={`flex items-center gap-2 px-4 py-3 font-semibold border-b-2 transition whitespace-nowrap ${
              activeTab === "trips"
                ? "border-sky-600 text-sky-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            <BookOpen size={20} />
            الرحلات ({trips.length})
          </button>
          <button
            onClick={() => setActiveTab("bookings")}
            className={`flex items-center gap-2 px-4 py-3 font-semibold border-b-2 transition whitespace-nowrap ${
              activeTab === "bookings"
                ? "border-sky-600 text-sky-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            <Check size={20} />
            الحجوزات ({totalBookings})
          </button>
          <button
            onClick={() => setActiveTab("messages")}
            className={`flex items-center gap-2 px-4 py-3 font-semibold border-b-2 transition whitespace-nowrap ${
              activeTab === "messages"
                ? "border-sky-600 text-sky-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            <Mail size={20} />
            الرسائل ({totalMessages})
          </button>
          <button
            onClick={() => setActiveTab("gallery")}
            className={`flex items-center gap-2 px-4 py-3 font-semibold border-b-2 transition whitespace-nowrap ${
              activeTab === "gallery"
                ? "border-sky-600 text-sky-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            }`}
          >
            <ImageIcon size={20} />
            معرض الرحلات
          </button>
        </div>

        {/* Trips Tab */}
        {activeTab === "trips" && (
          <div>
            <div className="mb-6">
              <Button
                onClick={handleAddNew}
                className="bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white flex items-center gap-2"
              >
                <Plus size={18} />
                إضافة رحلة جديدة
              </Button>
            </div>

            {showForm && (
              <Card className="mb-8 border-2 border-sky-200">
                <CardHeader>
                  <CardTitle>{editingId ? "تعديل الرحلة" : "إضافة رحلة جديدة"}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6 max-h-[600px] overflow-y-auto pr-3">
                    {/* Basic Information */}
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-sky-300">معلومات أساسية</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            1. {t.admin.trips.inputs["1"]} *
                          </label>
                          <input
                            type="text"
                            placeholder="مثال: مغامرة الصحراء"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            2. {t.admin.trips.inputs["3"]} *
                          </label>
                          <input
                            type="text"
                            placeholder="مثال: مرزوقة"
                            value={formData.destination}
                            onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            3. {t.admin.trips.inputs["4"]} *
                          </label>
                          <input
                            type="number"
                            placeholder="1299"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            4. {t.admin.trips.inputs["5"]}
                          </label>
                          <input
                            type="number"
                            placeholder="1599"
                            value={formData.originalPrice}
                            onChange={(e) => setFormData({ ...formData, originalPrice: parseFloat(e.target.value) })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            5. تاريخ البداية *
                          </label>
                          <input
                            type="date"
                            value={formData.startDate}
                            onChange={(e) => handleDateChange(e.target.value, formData.endDate)}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            6. تاريخ النهاية *
                          </label>
                          <input
                            type="date"
                            value={formData.endDate}
                            onChange={(e) => handleDateChange(formData.startDate, e.target.value)}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            7. {t.admin.trips.inputs["7"]} *
                          </label>
                          <input
                            type="number"
                            placeholder="20"
                            value={formData.maxParticipants}
                            onChange={(e) => setFormData({ ...formData, maxParticipants: parseFloat(e.target.value) })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            8. الموقع *
                          </label>
                          <select
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value as "tangier" | "tetouan" })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          >
                            <option value="tangier">طنجة</option>
                            <option value="tetouan">تطوان</option>
                          </select>
                        </div>
                      </div>
                      <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-700">
                          عدد أيام الرحلة: <span className="font-bold">{formData.duration}</span> أيام
                        </p>
                      </div>
                    </div>

                    {/* Description and Media */}
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-sky-300">الوصف والوسائط</h3>
                      <div className="space-y-4">
                        <div className="col-span-2">
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            9. {t.admin.trips.inputs["10"]}
                          </label>
                          <textarea
                            placeholder="اكتب وصفاً مفصلاً للرحلة"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                            rows={3}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            10. {t.admin.trips.inputs["11"]} *
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setFormData({ ...formData, imageFile: e.target.files?.[0] || null })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                          {formData.imageFile && (
                            <p className="text-sm text-green-600 mt-2">✓ {formData.imageFile.name}</p>
                          )}
                          {!formData.imageFile && formData.image && (
                            <p className="text-sm text-gray-600 mt-2">الصورة الحالية: {formData.image.substring(0, 30)}...</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Tab Contents */}
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-4 pb-2 border-b-2 border-sky-300">محتوى التبويبات</h3>
                      <div className="space-y-4">
                        {/* معلومات السعر - Price Info */}
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            11. معلومات السعر - ما يشمل الرحلة
                          </label>
                          <textarea
                            placeholder="رحلة الجمل، مخيم صحراوي، الوجبات، مرشد سياحي"
                            value={formData.includes}
                            onChange={(e) => setFormData({ ...formData, includes: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                            rows={2}
                          />
                        </div>

                        {/* المميزات البارزة - Highlights */}
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            12. المميزات البارزة
                          </label>
                          <textarea
                            placeholder="غروب الشمس الساحر، تجربة النوم تحت النجوم، التعرف على الثقافة البدوية"
                            value={formData.highlights}
                            onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                            rows={2}
                          />
                        </div>

                        {/* البرنامج اليومي - Daily Itinerary */}
                        <div className="border-2 border-orange-200 p-4 rounded-lg bg-orange-50">
                          <label className="text-sm font-semibold text-gray-900 mb-3 block">
                            13. البرنامج اليومي (أيام الرحلة)
                          </label>
                          <div className="space-y-3">
                            {formData.itineraryDays.map((day, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200">
                                <label className="text-xs font-bold text-gray-700 block mb-2">اليوم {day.day}</label>
                                <input
                                  type="text"
                                  placeholder="عنوان اليوم (مثال: الوصول)"
                                  value={day.title}
                                  onChange={(e) => {
                                    const newDays = [...formData.itineraryDays]
                                    newDays[idx].title = e.target.value
                                    setFormData({ ...formData, itineraryDays: newDays })
                                  }}
                                  className="w-full px-3 py-2 border border-gray-200 rounded mb-2 text-sm focus:border-sky-500 focus:outline-none"
                                />
                                <textarea
                                  placeholder="وصف اليوم"
                                  value={day.description}
                                  onChange={(e) => {
                                    const newDays = [...formData.itineraryDays]
                                    newDays[idx].description = e.target.value
                                    setFormData({ ...formData, itineraryDays: newDays })
                                  }}
                                  className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:border-sky-500 focus:outline-none"
                                  rows={2}
                                />
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* الإقامة - Accommodation */}
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            14. الإقامة - اسم الفندق/المكان
                          </label>
                          <input
                            type="text"
                            placeholder="خيمة بربرية تقليدية"
                            value={formData.accommodation}
                            onChange={(e) => setFormData({ ...formData, accommodation: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            15. تفاصيل الإقامة
                          </label>
                          <textarea
                            placeholder="خيام مريحة مع أسرة دافئة"
                            value={formData.accommodationDetails}
                            onChange={(e) => setFormData({ ...formData, accommodationDetails: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                            rows={2}
                          />
                        </div>

                        {/* الصور - Photos */}
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            16. الصور الإضافية
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => setFormData({ ...formData, photoFiles: Array.from(e.target.files || []) })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                          {formData.photoFiles.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {formData.photoFiles.map((file, idx) => (
                                <p key={idx} className="text-sm text-green-600">
                                  ✓ {file.name}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* معلومات عملية - Practical Information */}
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            17. ما يجب جلبه
                          </label>
                          <textarea
                            placeholder="كريم الشمس، ملابس دافئة، مشروبات ماء، نظارة شمسية"
                            value={formData.whatToBring}
                            onChange={(e) => setFormData({ ...formData, whatToBring: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                            rows={2}
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            18. اللغات
                          </label>
                          <input
                            type="text"
                            placeholder="العربية والأمازيغية والفرنسية"
                            value={formData.language}
                            onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            19. العملة
                          </label>
                          <input
                            type="text"
                            placeholder="درهم مغربي (MAD)"
                            value={formData.currency}
                            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            20. متطلبات الفيزا
                          </label>
                          <textarea
                            placeholder="تحقق من متطلبات الفيزا"
                            value={formData.visa}
                            onChange={(e) => setFormData({ ...formData, visa: e.target.value })}
                            className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                            rows={2}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <div className="flex-1">
                      <Button 
                        onClick={handleSave}
                        disabled={tripSaveStatus === "loading"}
                        className={`w-full text-white flex items-center justify-center gap-2 ${
                          tripSaveStatus === "loading"
                            ? "bg-gray-400"
                            : tripSaveStatus === "success"
                            ? "bg-green-500 hover:bg-green-600"
                            : tripSaveStatus === "error"
                            ? "bg-red-500 hover:bg-red-600"
                            : "bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700"
                        }`}
                      >
                        <Save size={18} />
                        {tripSaveStatus === "loading" ? "جاري..." : "حفظ"}
                      </Button>
                      {tripSaveMessage && (
                        <p className={`text-sm mt-2 text-center font-semibold ${
                          tripSaveStatus === "success"
                            ? "text-green-600"
                            : tripSaveStatus === "error"
                            ? "text-red-600"
                            : "text-blue-600"
                        }`}>
                          {tripSaveMessage}
                        </p>
                      )}
                    </div>
                    <Button onClick={() => setShowForm(false)} variant="outline" className="border-2">
                      إلغاء
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Trips List */}
            <div className="space-y-4">
              {trips.map((trip) => (
                <Card key={trip.id} className="border-0 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg">{trip.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {trip.location === "tangier" ? "طنجة" : "تطوان"} • {trip.destination} • {trip.duration} أيام • {trip.price} درهم
                        </p>
                        <p className="text-sm text-sky-600 font-semibold mt-1">
                          الأماكن المتاحة: {trip.maxParticipants - trip.currentBookings} من {trip.maxParticipants}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button onClick={() => handleEdit(trip)} variant="outline" size="sm" className="border-2">
                          <Edit2 size={16} />
                        </Button>
                        <Button onClick={() => handleDelete(trip.id)} variant="destructive" size="sm">
                          <Trash2 size={16} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            {bookings.length === 0 ? (
              <Card className="border-0">
                <CardContent className="pt-6 text-center text-gray-500">
                  لا توجد حجوزات حالياً
                </CardContent>
              </Card>
            ) : (
              bookings.map((booking) => (
                <Card key={booking.id} className="border-0 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <h3 className="font-bold text-lg">{booking.tripTitle}</h3>
                        <p className="text-sm text-muted-foreground">
                          الاسم: {booking.fullName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          البريد: {booking.email}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          الهاتف: {booking.phone}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">
                          عدد الضيوف: <span className="font-bold">{booking.guests}</span>
                        </p>
                        <p className="text-sm text-gray-600">
                          تاريخ البداية: <span className="font-bold">{booking.startDate}</span>
                        </p>
                        <p className="text-sm text-gray-600">
                          السعر الإجمالي: <span className="font-bold text-sky-600">{booking.totalPrice} درهم</span>
                        </p>
                        <p className="text-sm mt-2">
                          <span className={`inline-block px-3 py-1 rounded-full text-white text-xs font-bold ${
                            booking.status === "confirmed" ? "bg-green-500" : "bg-yellow-500"
                          }`}>
                            {booking.status === "confirmed" ? "مؤكد" : "قيد الانتظار"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {booking.status === "pending" && (
                        <Button
                          onClick={() => handleConfirmBooking(booking.id)}
                          className="bg-green-500 hover:bg-green-600 text-white flex items-center gap-2"
                        >
                          <Check size={16} />
                          تأكيد الحجز
                        </Button>
                      )}
                      <Button
                        onClick={() => handleDeleteBooking(booking.id)}
                        variant="destructive"
                      >
                        <Trash2 size={16} />
                        حذف
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Messages Tab */}
        {activeTab === "messages" && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <Card className="border-0">
                <CardContent className="pt-6 text-center text-gray-500">
                  لا توجد رسائل حالياً
                </CardContent>
              </Card>
            ) : (
              messages.map((message) => (
                <Card key={message.id} className="border-0 hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <h3 className="font-bold text-lg">{message.subject}</h3>
                        <p className="text-sm text-muted-foreground">
                          من: {message.fullName}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          البريد: {message.email}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          الهاتف: {message.phone}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">
                          التاريخ: {new Date(message.createdAt).toLocaleDateString("en-US")}
                        </p>
                        <p className="text-sm mt-2">
                          <span className={`inline-block px-3 py-1 rounded-full text-white text-xs font-bold ${
                            message.status === "read" ? "bg-green-500" : "bg-blue-500"
                          }`}>
                            {message.status === "read" ? "مقروءة" : "جديدة"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg mb-4">
                      <p className="text-gray-700 whitespace-pre-wrap">{message.message}</p>
                    </div>

                    <Button
                      onClick={() => handleDeleteMessage(message.id)}
                      variant="destructive"
                    >
                      <Trash2 size={16} />
                      حذف
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === "gallery" && (
          <div>
            <div className="mb-6">
              <div className="bg-sky-50 border-2 border-sky-300 rounded-lg p-6">
                <h3 className="text-lg font-bold mb-4">أضف صور من رحلاتك السابقة</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      اسم الرحلة
                    </label>
                    <input
                      id="galleryTripName"
                      type="text"
                      placeholder="مثال: مغامرة الصحراء"
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      وصف الصورة
                    </label>
                    <textarea
                      id="galleryDescription"
                      placeholder="وصف مختصر للصورة"
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                      rows={2}
                    />
                  </div>
                  <label className="flex items-center justify-center gap-3 px-6 py-8 border-2 border-dashed border-sky-300 rounded-lg cursor-pointer hover:bg-sky-100 transition">
                    <Upload size={24} className="text-sky-600" />
                    <div className="text-center">
                      <p className="font-semibold text-gray-900">اضغط لرفع الصور</p>
                      <p className="text-sm text-gray-600">PNG, JPG حتى 10MB</p>
                    </div>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const tripName = (document.getElementById("galleryTripName") as HTMLInputElement)?.value || "رحلة بدون اسم"
                        const description = (document.getElementById("galleryDescription") as HTMLTextAreaElement)?.value || "صورة من رحلاتنا"
                        Array.from(e.target.files || []).forEach(file => {
                          handleUploadPreviousTripImage(file, tripName, description)
                        })
                        if (document.getElementById("galleryTripName")) {
                          (document.getElementById("galleryTripName") as HTMLInputElement).value = ""
                        }
                        if (document.getElementById("galleryDescription")) {
                          (document.getElementById("galleryDescription") as HTMLTextAreaElement).value = ""
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>

            {previousTripsImages.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {previousTripsImages.map((image) => (
                  <div key={image.id} className="relative group">
                    {editingImageId === image.id ? (
                      <div className="bg-white border-2 border-sky-300 rounded-lg p-4 space-y-3">
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            اسم الرحلة
                          </label>
                          <input
                            type="text"
                            value={editFormData.tripName}
                            onChange={(e) => setEditFormData({ ...editFormData, tripName: e.target.value })}
                            className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-1 block">
                            وصف الصورة
                          </label>
                          <textarea
                            value={editFormData.description}
                            onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                            className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-sky-500 focus:outline-none"
                            rows={2}
                          />
                        </div>
                        <img
                          src={image.url || "/placeholder.svg"}
                          alt={image.tripName}
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleSaveGalleryImage(image.id)}
                            disabled={gallerySaveStatus === "loading"}
                            className={`flex-1 text-white flex items-center justify-center gap-2 ${
                              gallerySaveStatus === "loading"
                                ? "bg-gray-400"
                                : gallerySaveStatus === "success"
                                ? "bg-green-500 hover:bg-green-600"
                                : gallerySaveStatus === "error"
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-green-500 hover:bg-green-600"
                            }`}
                          >
                            <Save size={16} />
                            {gallerySaveStatus === "loading" ? "جاري..." : "حفظ"}
                          </Button>
                          <Button
                            onClick={handleCancelEditGalleryImage}
                            variant="outline"
                            className="flex-1 border-2"
                          >
                            إلغاء
                          </Button>
                        </div>
                        {gallerySaveMessage && (
                          <p className={`text-sm text-center font-semibold ${
                            gallerySaveStatus === "success"
                              ? "text-green-600"
                              : gallerySaveStatus === "error"
                              ? "text-red-600"
                              : "text-blue-600"
                          }`}>
                            {gallerySaveMessage}
                          </p>
                        )}
                      </div>
                    ) : (
                      <>
                        <div className="relative overflow-hidden rounded-lg">
                          <img
                            src={image.url || "/placeholder.svg"}
                            alt={image.tripName}
                            className="w-full h-48 object-cover rounded-lg group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="mt-2 space-y-1">
                          <p className="font-semibold text-gray-900 text-sm">{image.tripName}</p>
                          <p className="text-xs text-gray-600">{image.description}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(image.uploadedAt).toLocaleDateString("en-US")}
                          </p>
                        </div>
                        <div className="flex gap-2 mt-3 opacity-0 group-hover:opacity-100 transition">
                          <Button
                            onClick={() => handleEditGalleryImage(image)}
                            variant="outline"
                            size="sm"
                            className="flex-1 border-2"
                          >
                            <Edit2 size={16} />
                            تعديل
                          </Button>
                          <Button
                            onClick={() => handleDeletePreviousTripImage(image.id)}
                            variant="destructive"
                            size="sm"
                            className="flex-1"
                          >
                            <Trash2 size={16} />
                            حذف
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <Card className="border-0">
                <CardContent className="pt-6 text-center text-gray-500">
                  لم يتم رفع أي صور بعد. أضف صور من رحلاتك السابقة!
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
