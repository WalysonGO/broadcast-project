import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth'
import { auth } from '../firebase'

export const registerUser = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password)

export const loginUser = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password)

export const logoutUser = () => signOut(auth)

export const getCurrentUser = (): User | null => auth.currentUser
