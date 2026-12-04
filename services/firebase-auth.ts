import { onAuthStateChanged, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { getFirebase } from '@/lib/firebase';
import type { Session } from '@/types';
function toSession(user: User): Session { return { userId: user.uid, tenantId: user.uid, email: user.email ?? '', mode: 'firebase' }; }
export const firebaseAuth = {
 async login(email: string, password: string) { const result = await signInWithEmailAndPassword(getFirebase().auth, email, password); return toSession(result.user); },
 async logout() { await signOut(getFirebase().auth); },
 observe(callback: (session: Session | null) => void, onError: (error: Error) => void) { return onAuthStateChanged(getFirebase().auth, user => callback(user ? toSession(user) : null), onError); }
};
