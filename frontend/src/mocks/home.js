const today = new Date()
const eventDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 8)
const localDate = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const currentUser = {
  id: 'jesus', name: 'Jesús', initials: 'J',
  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=112&h=112&fit=crop&crop=faces',
}

export const nextEvent = {
  id: 'birthday-lucia', date: localDate(eventDate), type: 'Cumpleaños',
  person: { id: 'lucia', name: 'Lucía', age: 28, relationship: 'Amiga', wishCount: 6 },
  image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&h=500&fit=crop&crop=faces',
}

export const suggestedGifts = [
  { id: 'camera', personId: 'lucia', recipient: 'Lucía', name: 'Cámara instantánea', price: 89.99, image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop' },
  { id: 'headphones', personId: 'marcos', recipient: 'Marcos', name: 'Auriculares inalámbricos', price: 69.90, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop' },
  { id: 'plant', personId: 'lucia', recipient: 'Lucía', name: 'Una planta para su rincón', price: 24.50, image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400&h=300&fit=crop' },
]

export const pendingGifts = [
  { id: 'pending-camera', giftId: 'camera', personId: 'lucia' },
  { id: 'pending-headphones', giftId: 'headphones', personId: 'marcos' },
]
