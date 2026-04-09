import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, updateDoc, deleteDoc, collection, addDoc, query, where, onSnapshot, getDocFromServer, Timestamp, orderBy } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Error Handling Spec for Firestore Operations
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  friendlyMessage: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

const getFriendlyMessage = (error: any): string => {
  if (!error || typeof error !== 'object') return 'An unexpected error occurred with the database.';
  
  const code = error.code;
  const message = error.message || '';

  switch (code) {
    case 'permission-denied':
      return 'Access denied. You do not have permission to perform this action. This might be due to security rules or your current login status.';
    case 'unauthenticated':
      return 'You must be signed in to perform this action. Please sign in and try again.';
    case 'not-found':
      return 'The requested document or resource could not be found.';
    case 'already-exists':
      return 'The document you are trying to create already exists.';
    case 'resource-exhausted':
      return 'System quota exceeded. Please try again later.';
    case 'unavailable':
      return 'The database is currently unavailable. This is usually a temporary network issue. Please check your connection.';
    case 'deadline-exceeded':
      return 'The operation took too long and timed out. Please try again.';
    case 'cancelled':
      return 'The operation was cancelled.';
    case 'invalid-argument':
      return 'One or more arguments provided to the operation are invalid.';
    case 'failed-precondition':
      if (message.includes('index')) {
        return 'This query requires a new index. Please wait for it to be created or contact support.';
      }
      return 'The operation failed because the system is not in the required state.';
    case 'out-of-range':
      return 'The operation was attempted past the valid range.';
    case 'unimplemented':
      return 'This operation is not implemented or supported.';
    case 'internal':
      return 'An internal error occurred in the database system.';
    case 'data-loss':
      return 'Unrecoverable data loss or corruption occurred.';
    default:
      return message || 'An unexpected database error occurred.';
  }
};

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const friendlyMessage = getFriendlyMessage(error);

  const errInfo: FirestoreErrorInfo = {
    error: rawMessage,
    friendlyMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate Connection to Firestore
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
    // Skip logging for other errors, as this is simply a connection test.
  }
}
testConnection();

// Auth Helpers
let isSigningIn = false;

export const signInWithGoogle = async () => {
  if (isSigningIn) {
    console.warn('Sign-in already in progress');
    return;
  }
  
  isSigningIn = true;
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Create/Update user profile in Firestore
    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        language: 'English',
        fontSize: 'large',
        createdAt: Timestamp.now()
      });
    }
    return user;
  } catch (error: any) {
    if (error.code === 'auth/cancelled-popup-request') {
      console.warn('Sign-in popup request was cancelled by a newer request.');
    } else {
      console.error('Error signing in with Google:', error);
    }
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const logout = () => signOut(auth);
