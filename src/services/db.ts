import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, collection, getDocs, updateDoc, deleteDoc, query, where, writeBatch } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Flashcard, ReviewData, ProgressStats } from '../types';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export const signIn = () => signInWithPopup(auth, new GoogleAuthProvider());
export const logOut = () => signOut(auth);

// --- Errors ---
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- User Profile ---
export async function ensureUserProfile(user: User) {
  const userRef = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        email: user.email,
        createdAt: Date.now()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
  }
}

// --- Cards ---
export async function fetchFlashcards(userId: string): Promise<Flashcard[]> {
  try {
    const q = collection(db, `users/${userId}/flashcards`);
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data() as Flashcard);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${userId}/flashcards`);
    return [];
  }
}

export async function saveFlashcard(userId: string, card: Flashcard) {
  try {
    const cardRef = doc(db, `users/${userId}/flashcards`, card.id);
    await setDoc(cardRef, { ...card, createdAt: card.createdAt || Date.now() }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${userId}/flashcards`);
  }
}

export async function deleteFlashcardDB(userId: string, cardId: string) {
  try {
    const cardRef = doc(db, `users/${userId}/flashcards`, cardId);
    await deleteDoc(cardRef);
  } catch(error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}/flashcards`);
  }
}

// --- Reviews ---
export async function fetchReviews(userId: string): Promise<Record<string, ReviewData>> {
  try {
    const q = collection(db, `users/${userId}/reviews`);
    const snap = await getDocs(q);
    const result: Record<string, ReviewData> = {};
    snap.docs.forEach(d => {
      result[d.id] = d.data() as ReviewData;
    });
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `users/${userId}/reviews`);
    return {};
  }
}

export async function saveReview(userId: string, review: ReviewData) {
  try {
     const reviewRef = doc(db, `users/${userId}/reviews`, review.cardId);
     await setDoc(reviewRef, { ...review, updatedAt: Date.now() }, { merge: true });
  } catch (error) {
     handleFirestoreError(error, OperationType.CREATE, `users/${userId}/reviews`);
  }
}

export async function deleteReviewDB(userId: string, cardId: string) {
  try {
    const reviewRef = doc(db, `users/${userId}/reviews`, cardId);
    await deleteDoc(reviewRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${userId}/reviews`);
  }
}

// --- Stats ---
export async function fetchStats(userId: string): Promise<ProgressStats | null> {
  try {
    const statRef = doc(db, `users/${userId}/stats`, 'progress');
    const snap = await getDoc(statRef);
    if (snap.exists()) {
      return snap.data() as ProgressStats;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${userId}/stats/progress`);
    return null;
  }
}

export async function saveStats(userId: string, stats: ProgressStats) {
  try {
    const statRef = doc(db, `users/${userId}/stats`, 'progress');
    await setDoc(statRef, { ...stats, updatedAt: Date.now() }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `users/${userId}/stats/progress`);
  }
}
