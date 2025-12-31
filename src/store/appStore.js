import { create } from 'zustand'

const randomName = () => {
  const animals = ['Owl', 'Fox', 'Bear', 'Hawk', 'Koala', 'Panda', 'Tiger', 'Wolf']
  const adjectives = ['Brisk', 'Calm', 'Bright', 'Swift', 'Merry', 'Bold', 'Quiet', 'Lively']
  const a = adjectives[Math.floor(Math.random() * adjectives.length)]
  const b = animals[Math.floor(Math.random() * animals.length)]
  return `${a}${b}`
}

const randomColor = () => {
  const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#22c55e', '#14b8a6']
  return colors[Math.floor(Math.random() * colors.length)]
}

export const useAppStore = create((set) => ({
  selectedImage: null,
  modalOpen: false,
  user: { name: randomName(), color: randomColor() },
  setSelectedImage: (image) => set({ selectedImage: image }),
  openModal: () => set({ modalOpen: true }),
  closeModal: () => set({ modalOpen: false }),
}))

