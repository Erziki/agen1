const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://hospitality.createvia.org/api"

console.log('[v0] API Base URL:', API_BASE)

async function compressImage(file: File, maxWidth: number = 1200, maxHeight: number = 800, quality: number = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = (event) => {
      const img = new Image()
      img.src = event.target?.result as string
      img.onload = () => {
        const canvas = document.createElement('canvas')
        let width = img.width
        let height = img.height

        // Calculate new dimensions maintaining aspect ratio
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width)
            width = maxWidth
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height)
            height = maxHeight
          }
        }

        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height)
        }

        const compressedBase64 = canvas.toDataURL('image/jpeg', quality)
        console.log('[v0] Image compressed from', file.size, 'bytes to', compressedBase64.length, 'bytes')
        resolve(compressedBase64)
      }
      img.onerror = () => reject(new Error('Failed to load image'))
    }
    reader.onerror = () => reject(new Error('Failed to read file'))
  })
}

export interface TripOffer {
  id: number
  title: string
  destination: string
  description: string
  price: number
  originalPrice?: number
  duration: number
  startDate: string
  endDate: string
  image: string
  rating: number
  reviews: number
  includes: string[]
  itinerary: { day: number; title: string; description: string }[]
  maxParticipants: number
  currentBookings: number
  availableSpots: number
  location: "tangier" | "tetouan"
  status: "active" | "inactive"
  createdAt: string
  highlights?: string[]
  accommodation?: string
  accommodationDetails?: string
  practicalInfo?: {
    bestTime?: string
    whatToBring?: string[]
    language?: string
    currency?: string
    visa?: string
  }
  photos?: string[]
}

export interface Booking {
  id: number
  tripId: number
  tripTitle: string
  fullName: string
  email: string
  phone: string
  guests: number
  startDate: string
  totalPrice: number
  status: "pending" | "confirmed"
  createdAt: string
}

export interface Message {
  id: number
  fullName: string
  email: string
  phone: string
  subject: string
  message: string
  status: "unread" | "read"
  createdAt: string
}

export interface GalleryImage {
  id: string
  url: string
  tripName: string
  description: string
  uploadedAt: string
}

export const tripAPI = {
  // TRIPS ENDPOINTS
  getTrips: async () => {
    try {
      console.log('[v0] Fetching trips from:', `${API_BASE}/trips.php?action=all`)
      const response = await fetch(`${API_BASE}/trips.php?action=all`)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error('[v0] API Error Response:', errorText)
        throw new Error(`HTTP ${response.status}: ${errorText.substring(0, 200)}`)
      }
      
      const data = await response.json()
      console.log('[v0] Trips fetched successfully:', data.length, 'trips')
      return data
    } catch (error) {
      console.error("[v0] Error fetching trips:", error)
      throw error
    }
  },

  getTripsByLocation: async (location: "tangier" | "tetouan") => {
    try {
      const trips = await tripAPI.getTrips()
      return trips.filter((trip: TripOffer) => trip.location === location)
    } catch (error) {
      console.error("Error fetching trips by location:", error)
      return []
    }
  },

  getTripById: async (id: number) => {
    try {
      const response = await fetch(`${API_BASE}/trips.php?action=single&id=${id}`)
      if (!response.ok) throw new Error('Failed to fetch trip')
      return await response.json()
    } catch (error) {
      console.error("Error fetching trip:", error)
      return null
    }
  },

  createTrip: async (tripData: any) => {
    try {
      console.log('[v0] Creating trip:', tripData.title)
      console.log('[v0] API endpoint:', `${API_BASE}/trips.php`)
      
      const response = await fetch(`${API_BASE}/trips.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tripData),
      })
      
      const responseText = await response.text()
      console.log('[v0] API Response Status:', response.status)
      console.log('[v0] API Response Body:', responseText)
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${responseText.substring(0, 500)}`)
      }
      
      const data = JSON.parse(responseText)
      console.log('[v0] Trip created successfully:', data)
      return data
    } catch (error) {
      console.error("[v0] Error creating trip:", error)
      throw error
    }
  },

  updateTrip: async (id: number, tripData: any) => {
    try {
      console.log('[v0] Updating trip ID:', id)
      
      const response = await fetch(`${API_BASE}/trips.php`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ...tripData, id }),
      })
      
      const responseText = await response.text()
      console.log('[v0] Update Response Status:', response.status)
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${responseText.substring(0, 500)}`)
      }
      
      const data = JSON.parse(responseText)
      console.log('[v0] Trip updated successfully')
      return data
    } catch (error) {
      console.error("[v0] Error updating trip:", error)
      throw error
    }
  },

  deleteTrip: async (id: number) => {
    try {
      console.log('[v0] Deleting trip ID:', id)
      
      const response = await fetch(`${API_BASE}/trips.php`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      })
      
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }
      
      return await response.json()
    } catch (error) {
      console.error("[v0] Error deleting trip:", error)
      throw error
    }
  },

  // BOOKINGS ENDPOINTS
  getBookings: async () => {
    try {
      console.log('[v0] Fetching bookings from:', `${API_BASE}/bookings.php`)
      const response = await fetch(`${API_BASE}/bookings.php`)
      
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }
      
      const data = await response.json()
      console.log('[v0] Bookings fetched successfully:', data.length, 'bookings')
      return data
    } catch (error) {
      console.error("[v0] Error fetching bookings:", error)
      return []
    }
  },

  createBooking: async (bookingData: Omit<Booking, "id" | "createdAt">) => {
    try {
      console.log('[v0] Creating booking for trip:', bookingData.tripId)
      const response = await fetch(`${API_BASE}/bookings.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      })
      if (!response.ok) {
        const errorText = await response.text()
        console.error('[v0] Booking creation failed:', errorText)
        throw new Error('Failed to create booking')
      }
      const data = await response.json()
      console.log('[v0] Booking created successfully:', data)
      return data
    } catch (error) {
      console.error("[v0] Error creating booking:", error)
      throw error
    }
  },

  updateBookingStatus: async (id: number, status: "pending" | "confirmed") => {
    try {
      console.log('[v0] Updating booking status:', id, status)
      const response = await fetch(`${API_BASE}/bookings.php`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, status }),
      })
      if (!response.ok) throw new Error('Failed to update booking')
      return await response.json()
    } catch (error) {
      console.error("[v0] Error updating booking:", error)
      throw error
    }
  },

  deleteBooking: async (id: number) => {
    try {
      console.log('[v0] Deleting booking:', id)
      const response = await fetch(`${API_BASE}/bookings.php`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      })
      if (!response.ok) throw new Error('Failed to delete booking')
      return await response.json()
    } catch (error) {
      console.error("[v0] Error deleting booking:", error)
      throw error
    }
  },

  // MESSAGES ENDPOINTS
  getMessages: async () => {
    try {
      console.log('[v0] Fetching messages from:', `${API_BASE}/messages.php`)
      const response = await fetch(`${API_BASE}/messages.php`)
      
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }
      
      const data = await response.json()
      console.log('[v0] Messages fetched successfully:', data.length, 'messages')
      return data
    } catch (error) {
      console.error("[v0] Error fetching messages:", error)
      return []
    }
  },

  createMessage: async (messageData: Omit<Message, "id" | "createdAt" | "status">) => {
    try {
      console.log('[v0] Creating message from:', messageData.email)
      const response = await fetch(`${API_BASE}/messages.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageData),
      })
      if (!response.ok) {
        const errorText = await response.text()
        console.error('[v0] Message creation failed:', errorText)
        throw new Error('Failed to send message')
      }
      const data = await response.json()
      console.log('[v0] Message created successfully:', data)
      return data
    } catch (error) {
      console.error("[v0] Error sending message:", error)
      throw error
    }
  },

  deleteMessage: async (id: number) => {
    try {
      console.log('[v0] Deleting message:', id)
      const response = await fetch(`${API_BASE}/messages.php`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      })
      if (!response.ok) throw new Error('Failed to delete message')
      return await response.json()
    } catch (error) {
      console.error("[v0] Error deleting message:", error)
      throw error
    }
  },

  // GALLERY ENDPOINTS
  getGalleryImages: async () => {
    try {
      const response = await fetch(`${API_BASE}/gallery.php`)
      if (!response.ok) throw new Error('Failed to fetch gallery images')
      return await response.json()
    } catch (error) {
      console.error("[v0] Error fetching gallery images:", error)
      return []
    }
  },

  uploadGalleryImage: async (imageData: { image_url: string; trip_name: string; description: string }) => {
    try {
      console.log('[v0] Uploading gallery image for trip:', imageData.trip_name)
      const response = await fetch(`${API_BASE}/gallery.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(imageData),
      })
      if (!response.ok) throw new Error('Failed to upload image')
      return await response.json()
    } catch (error) {
      console.error("[v0] Error uploading image:", error)
      throw error
    }
  },

  deleteGalleryImage: async (id: number) => {
    try {
      const response = await fetch(`${API_BASE}/gallery.php`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      })
      if (!response.ok) throw new Error('Failed to delete image')
      return await response.json()
    } catch (error) {
      console.error("[v0] Error deleting image:", error)
      throw error
    }
  },

  // Initialize sample data in database (run once)
  initializeSampleTrips: async () => {
    try {
      const trips = await tripAPI.getTrips()
      if (trips.length > 0) return // Already initialized

      const sampleTrips = [
        {
          title: "مغامرة الصحراء",
          destination: "مرزوقة",
          description: "اختبر سحر الصحراء مع رحلات الجمل والمخيمات الصحراوية التقليدية",
          price: 1299,
          originalPrice: 1599,
          duration: 4,
          startDate: "2025-01-15",
          endDate: "2025-01-19",
          image: "/sahara-desert-camel-camp-sunset.jpg",
          rating: 4.8,
          reviews: 156,
          location: "tangier",
          maxParticipants: 20,
          status: "active",
          includes: ["رحلة الجمل", "مخيم صحراوي", "الوجبات", "مرشد سياحي"],
          highlights: ["غروب الشمس الساحر", "تجربة النوم تحت النجوم", "الثقافة البدوية"],
          accommodation: "خيمة بربرية تقليدية",
          accommodationDetails: "خيام مريحة مع أسرة دافئة",
          itinerary: [
            { day: 1, title: "الوصول", description: "الاستقبال من مراكش" },
            { day: 2, title: "استكشاف", description: "رحلة الجمل" },
          ],
          currentBookings: 0,
        },
      ]

      for (const trip of sampleTrips) {
        await tripAPI.createTrip(trip)
      }
    } catch (error) {
      console.error("[v0] Error initializing sample trips:", error)
    }
  },
}
