// FIX: Switch to Firebase v8 compat imports and API calls.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import { auth } from '../config/firebase';
// FIX: The User type is not exported from 'firebase/compat/auth'. It should be imported from the v9 'firebase/auth' module, which is type-compatible.
import { User } from 'firebase/auth';

import { getAuthErrorMessage } from '../utils/authErrors';

// Handle auth errors and convert to user-friendly messages
const handleAuthError = (error: any) => {
    console.error("Firebase Auth Error:", error.code, error.message);
    return getAuthErrorMessage(error);
};

const signUp = async (displayName: string, email: string, password: string): Promise<User> => {
    try {
      const userCredential = await auth.createUserWithEmailAndPassword(email, password);
      await userCredential.user!.updateProfile({ displayName });
      return userCredential.user!;
    } catch (error) {
      throw new Error(handleAuthError(error));
    }
};

const signIn = async (email: string, password: string): Promise<User> => {
    try {
      const userCredential = await auth.signInWithEmailAndPassword(email, password);
      return userCredential.user!;
    } catch (error) {
      throw new Error(handleAuthError(error));
    }
};

const signOut = async (): Promise<void> => {
    try {
      await auth.signOut();
    } catch (error) {
      throw new Error(handleAuthError(error));
    }
};

const onAuthStateChanged = (callback: (user: User | null) => void) => {
  return auth.onAuthStateChanged(callback);
}

const authService = {
    signUp,
    signIn,
    signOut,
    onAuthStateChanged,
};

export default authService;