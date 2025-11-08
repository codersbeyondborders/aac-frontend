
import { auth } from '../config/firebase';

// Get API base URL from environment variable, default to '/api/v1'
// Vite automatically exposes VITE_* variables via import.meta.env
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

// Custom Error class for API errors
class ApiError extends Error {
  constructor(message: string, public status: number, public response: any) {
    super(message);
    this.name = 'ApiError';
  }
}

// Function to get the auth header
const getAuthHeader = async (): Promise<{ [key: string]: string }> => {
  const user = auth.currentUser;
  if (!user) {
    return {};
  }
  try {
    const token = await user.getIdToken();
    return { 'Authorization': `Bearer ${token}` };
  } catch (error) {
    console.error("Error getting auth token:", error);
    return {};
  }
};

// Core request function
const request = async <T>(endpoint: string, method: string, body?: any): Promise<T> => {
  const authHeader = await getAuthHeader();
  const headers: HeadersInit = {
    ...authHeader,
  };

  const config: RequestInit = {
    method,
    headers,
  };

  if (body) {
    if (body instanceof FormData) {
      // Let the browser set the Content-Type for FormData
      config.body = body;
    } else {
      headers['Content-Type'] = 'application/json';
      config.body = JSON.stringify(body);
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = { message: 'Failed to parse error response.' };
      }
      throw new ApiError(
        errorData.message || `Request failed with status ${response.status}`,
        response.status,
        errorData
      );
    }
    
    if (response.status === 204) {
      return null as T;
    }

    return await response.json() as T;

  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    console.error('Network or other fetch error:', error);
    throw new Error('A network error occurred. Please try again.');
  }
};

const apiService = {
  get: <T>(endpoint: string) => request<T>(endpoint, 'GET'),
  post: <T>(endpoint:string, body: any) => request<T>(endpoint, 'POST', body),
  put: <T>(endpoint: string, body: any) => request<T>(endpoint, 'PUT', body),
  delete: <T>(endpoint: string) => request<T>(endpoint, 'DELETE'),
};

export default apiService;