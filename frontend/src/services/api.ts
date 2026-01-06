// // Define ImportMeta for TypeScript
// interface ImportMeta {
//   env: {
//     VITE_API_URL?: string;
//   };
// }

// const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:8000';

// // Helper function to get auth headers
// const getAuthHeaders = (): HeadersInit => {
//   const token = localStorage.getItem('token');
//   const headers: HeadersInit = {
//     'Content-Type': 'application/json',
//   };
  
//   if (token) {
//     headers['Authorization'] = `Bearer ${token}`;
//   }
  
//   return headers;
// };

// export const api = {
//   // Auth endpoints
//   async login(email: string, password: string) {
//     const response = await fetch(`${API_URL}/api/login/`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ email, password }),
//     });
//     return response.json();
//   },

//   async signup(email: string, password: string) {
//     const response = await fetch(`${API_URL}/api/signup/`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ email, password }),
//     });
//     return response.json();
//   },

//   // Trip endpoints (will add later)
//   async createTrip(tripData: any) {
//      console.log('Sending trip data:', tripData); // Add this for debugging
//     const response = await fetch(`${API_URL}/api/trips/`, {
//       method: 'POST',
//       headers: getAuthHeaders(),
//       body: JSON.stringify(tripData),
//     });console.log('Response status:', response.status); // Debug
//     if (!response.ok) {
//       throw new Error(`Failed to create trip: ${response.statusText}`);
//     }
//     return response.json();
//   },

//   async getTrips() {
//     const response = await fetch(`${API_URL}/api/trips/`, {
//       headers: getAuthHeaders(),
//     });
//     return response.json();
//   },

//   async getTrip(id: number) {
//     const response = await fetch(`${API_URL}/api/trips/${id}/`, {
//       headers: getAuthHeaders(),
//     });
//     return response.json();
//   },
// };
// Define ImportMeta for TypeScript
interface ImportMeta {
  env: {
    VITE_API_URL?: string;
  };
}

// IMPORTANT: Make sure this matches your backend URL
// Option A: If your backend is at http://localhost:8000/api
const API_URL = 'http://localhost:8000/api'; // ✅ INCLUDES /api

// Option B: If your backend is at http://localhost:8000 (without /api)
// const API_URL = 'http://localhost:8000'; // Then update all endpoints to include /api/

// Helper function to get auth headers
const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  return headers;
};

export const api = {
  // ========== AUTH ENDPOINTS ==========
  async login(email: string, password: string) {
    console.log('🔐 Login attempt for:', email);
    
    const response = await fetch(`${API_URL}/login/`, { // ✅ /api/login/
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    const data = await response.json();
    
    // ✅ CRITICAL: Save token to localStorage
    if (data.access) {
      localStorage.setItem('token', data.access);
      localStorage.setItem('refreshToken', data.refresh);
      localStorage.setItem('userEmail', email);
      console.log('✅ Token saved to localStorage');
    } else {
      console.error('❌ No token in response:', data);
    }
    
    return data;
  },

  async signup(email: string, password: string) {
    console.log('📝 Signup attempt for:', email);
    
    const response = await fetch(`${API_URL}/signup/`, { // ✅ /api/signup/
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    return response.json();
  },

  // ========== TRIP ENDPOINTS ==========
  async createTrip(tripData: any) {
    console.log('🚀 === CREATE TRIP DEBUG START ===');
    console.log('1. API_URL:', API_URL);
    console.log('2. Full endpoint URL:', `${API_URL}/trips/`);
    console.log('3. Token exists:', !!localStorage.getItem('token'));
    console.log('4. Token value:', localStorage.getItem('token'));
    console.log('5. Trip data being sent:', tripData);
    console.log('6. Headers being sent:', getAuthHeaders());
    console.log('🚀 === DEBUG END ===');
    
    const response = await fetch(`${API_URL}/trips/`, { // ✅ /api/trips/
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(tripData),
    });
    
    console.log('📥 Response status:', response.status);
    
    // Try to get response text first
    const responseText = await response.text();
    console.log('📥 Response text:', responseText);
    
    if (!response.ok) {
      console.error('❌ Request failed:', response.status, responseText);
      throw new Error(`Failed to create trip: ${response.status} - ${responseText}`);
    }
    
    try {
      const data = JSON.parse(responseText);
      console.log('✅ Trip created successfully:', data);
      return data;
    } catch (error) {
      console.error('❌ Failed to parse JSON:', error);
      throw new Error('Invalid JSON response from server');
    }
  },

  async getTrips() {
    console.log('📋 Fetching trips from:', `${API_URL}/trips/`);
    
    const response = await fetch(`${API_URL}/trips/`, { // ✅ /api/trips/
      headers: getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to get trips: ${response.statusText}`);
    }
    
    return response.json();
  },

  async getTrip(id: number) {
    console.log('🔍 Fetching trip ID:', id, 'from:', `${API_URL}/trips/${id}/`);
    
    const response = await fetch(`${API_URL}/trips/${id}/`, { // ✅ /api/trips/{id}/
      headers: getAuthHeaders(),
    });
    
    if (!response.ok) {
      throw new Error(`Failed to get trip: ${response.statusText}`);
    }
    
    return response.json();
  },

  // ========== UTILITY FUNCTIONS ==========
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userEmail');
    console.log('👋 User logged out');
  },

  isAuthenticated(): boolean {
    const token = localStorage.getItem('token');
    const hasToken = !!token;
    console.log('🔐 Auth check:', hasToken ? 'User is authenticated' : 'No token found');
    return hasToken;
  },

  getCurrentUser(): string | null {
    return localStorage.getItem('userEmail');
  },
};