/**
 * Converts Firebase Auth error codes to user-friendly plain English messages
 */
export const getAuthErrorMessage = (error: any): string => {
  // Handle string errors
  if (typeof error === 'string') {
    return error;
  }

  // Handle Error objects
  if (error?.message && !error?.code) {
    return error.message;
  }

  // Handle Firebase Auth errors with error codes
  const errorCode = error?.code || error?.errorCode;

  if (!errorCode) {
    return 'An unexpected error occurred. Please try again.';
  }

  // Firebase Auth error codes to user-friendly messages
  const errorMessages: { [key: string]: string } = {
    // Authentication errors
    'auth/email-already-in-use': 'This email address is already registered. Please sign in instead.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled. Please contact support.',
    'auth/weak-password': 'Password is too weak. Please use at least 6 characters.',
    'auth/user-disabled': 'This account has been disabled. Please contact support.',
    'auth/user-not-found': 'No account found with this email address. Please check your email or register.',
    'auth/wrong-password': 'Incorrect password. Please try again or reset your password.',
    'auth/invalid-credential': 'Invalid email or password. Please check your credentials and try again.',
    'auth/invalid-verification-code': 'Invalid verification code. Please try again.',
    'auth/invalid-verification-id': 'Invalid verification ID. Please try again.',
    
    // Network errors
    'auth/network-request-failed': 'Network error. Please check your internet connection and try again.',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later or reset your password.',
    
    // Token errors
    'auth/expired-action-code': 'This link has expired. Please request a new one.',
    'auth/invalid-action-code': 'This link is invalid or has already been used.',
    
    // User management errors
    'auth/user-token-expired': 'Your session has expired. Please sign in again.',
    'auth/requires-recent-login': 'For security, please sign in again to complete this action.',
    
    // Other common errors
    'auth/popup-closed-by-user': 'Sign-in window was closed. Please try again.',
    'auth/cancelled-popup-request': 'Only one sign-in request can be processed at a time.',
    'auth/account-exists-with-different-credential': 'An account already exists with the same email but different sign-in method.',
    'auth/credential-already-in-use': 'This credential is already associated with a different account.',
    'auth/operation-not-supported-in-this-environment': 'This operation is not supported in your current environment.',
    'auth/timeout': 'The operation timed out. Please try again.',
    'auth/unverified-email': 'Please verify your email address before signing in.',
    'auth/missing-email': 'Email address is required.',
    'auth/missing-password': 'Password is required.',
    'auth/quota-exceeded': 'Service quota exceeded. Please try again later.',
  };

  // Return user-friendly message or fallback to original message
  return errorMessages[errorCode] || error?.message || 'An unexpected error occurred. Please try again.';
};

