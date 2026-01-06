// frontend/src/services/auth.ts
export const auth = {
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  },

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('userEmail');
    window.location.href = '/';
  },

  getToken(): string | null {
    return localStorage.getItem('token');
  },
  
  getCurrentUser(): string | null {
    return localStorage.getItem('userEmail');
  }
};