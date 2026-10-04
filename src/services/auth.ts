import type { LoginFormValues } from '../schemas/authSchema';
import type { AuthResponse, UserProfile } from '../types/auth';

/**
 * Project Oracle Authentication Service
 * 
 * This service provides an abstraction layer over authentication.
 * Backend authentication is enabled by default. A mock provider is available
 * for local previews when explicitly enabled.
 * 
 * The FastAPI backend is expected to provide endpoints:
 *     POST /api/v1/auth/login or /api/v1/auth/token (OAuth2 Password Bearer)
 *     GET /api/v1/auth/me
 *     POST /api/v1/auth/logout
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_AUTH !== 'false';

class AuthService {
  private currentUser: UserProfile | null = null;
  private token: string | null = null;

  constructor() {
    // Restore session if present
    const savedUser = localStorage.getItem('oracle_user');
    const savedToken = localStorage.getItem('oracle_token');
    if (savedUser && savedToken) {
      try {
        this.currentUser = JSON.parse(savedUser);
        this.token = savedToken;
      } catch (e) {
        console.error('Failed to parse cached session', e);
        this.clearSession();
      }
    }
  }

  /**
   * Primary login method
   */
  async login(credentials: LoginFormValues): Promise<AuthResponse> {
    if (USE_MOCK_AUTH) {
      return this.mockLogin(credentials);
    }
    return this.fastApiLogin(credentials);
  }

  /**
   * Future FastAPI Integration Endpoint
   * Ready for direct hookup once FastAPI backend is deployed
   */
  private async fastApiLogin(credentials: LoginFormValues): Promise<AuthResponse> {
    try {
      // FastAPI typically expects OAuth2PasswordRequestForm (form-data: username, password)
      // or JSON body depending on API design. Here we support JSON with fallback.
      const response = await fetch(`${API_BASE_URL}/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          username: credentials.username,
          password: credentials.password,
          remember_me: credentials.rememberMe,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error: errorData.detail || 'Authentication failed. Please verify your credentials.',
        };
      }

      const data = await response.json();
      const token = data.access_token || data.token;
      const user: UserProfile = data.user || {
        id: data.user_id || 'usr_api_user',
        username: credentials.username,
        name: data.full_name || credentials.username,
        email: credentials.username,
        role: data.role || 'Workspace user',
        department: data.department || 'Project Oracle',
      };

      if (credentials.rememberMe) {
        this.saveSession(user, token);
      } else {
        this.currentUser = user;
        this.token = token;
      }

      return {
        success: true,
        user,
        token,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error';
      return {
        success: false,
        error: `Could not connect to the Oracle authentication service (${message}).`,
      };
    }
  }

  /**
   * Mock login implementation simulating network delay and validation
   */
  private async mockLogin(credentials: LoginFormValues): Promise<AuthResponse> {
    // Simulate network latency (600ms - 900ms)
    await new Promise((resolve) => setTimeout(resolve, 750));

    // Simple validation rule: passwords < 6 chars are already rejected by Zod schema
    // In demo mode, accept any non-empty input or provide a standard mock profile
    const username = credentials.username.trim();
    
    // Create realistic profile
    const displayName = username.includes('@') 
      ? username.split('@')[0].replace('.', ' ').replace(/\b\w/g, (c) => c.toUpperCase())
      : username;

    const mockUser: UserProfile = {
      id: 'usr_mock_' + Math.random().toString(36).substring(2, 9),
      username: username,
      name: displayName,
      email: username,
      role: 'Workspace user',
      department: 'Project Oracle',
    };

    const mockToken = 'mock_jwt_' + btoa(JSON.stringify({ 
      sub: mockUser.id, 
      iss: 'project-oracle-auth',
      exp: Date.now() + (credentials.rememberMe ? 30 * 86400000 : 86400000) 
    }));

    if (credentials.rememberMe) {
      this.saveSession(mockUser, mockToken);
    } else {
      this.currentUser = mockUser;
      this.token = mockToken;
    }

    return {
      success: true,
      user: mockUser,
      token: mockToken,
    };
  }

  logout(): void {
    this.clearSession();
  }

  getCurrentUser(): UserProfile | null {
    return this.currentUser;
  }

  getToken(): string | null {
    return this.token;
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  isMockAuthEnabled(): boolean {
    return USE_MOCK_AUTH;
  }

  updateUser(user: UserProfile): void {
    this.currentUser = user;
    if (localStorage.getItem('oracle_user')) {
      localStorage.setItem('oracle_user', JSON.stringify(user));
    }
  }

  private saveSession(user: UserProfile, token: string): void {
    this.currentUser = user;
    this.token = token;
    localStorage.setItem('oracle_user', JSON.stringify(user));
    localStorage.setItem('oracle_token', token);
  }

  private clearSession(): void {
    this.currentUser = null;
    this.token = null;
    localStorage.removeItem('oracle_user');
    localStorage.removeItem('oracle_token');
  }
}

export const authService = new AuthService();
