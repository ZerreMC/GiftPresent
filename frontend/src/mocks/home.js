const today = new Date()
const dateInDays = days => {
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export const currentUser = {
  id: 'jesus', name: 'Jesús', initials: 'J',
  avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=112&h=112&fit=crop&crop=faces',
}

export const events = [
  {
    id: 'birthday-lucia', date: dateInDays(8), type: 'Cumpleaños',
    person: { id: 'lucia', name: 'Lucía', age: 28, relationship: 'Amiga', wishCount: 6 },
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&h=500&fit=crop&crop=faces',
  },
  {
    id: 'birthday-marcos', date: dateInDays(15), type: 'Cumpleaños',
    person: { id: 'marcos', name: 'Marcos', age: 31, relationship: 'Amigo', wishCount: 3 },
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=800&h=500&fit=crop&crop=faces',
  },
  {
    id: 'graduation-elena', date: dateInDays(24), type: 'Graduación',
    person: { id: 'elena', name: 'Elena', age: 24, relationship: 'Prima', wishCount: 4 },
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&h=500&fit=crop&crop=faces',
  },
  {
    id: 'birthday-daniel', date: dateInDays(32), type: 'Cumpleaños',
    person: { id: 'daniel', name: 'Daniel', age: 30, relationship: 'Hermano', wishCount: 5 },
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&h=500&fit=crop&crop=faces',
  },
]
