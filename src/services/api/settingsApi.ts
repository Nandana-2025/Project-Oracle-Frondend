import apiClient from './client';
import { authService } from '../auth';
import type {
  UserSettings,
  OracleSystemStatus,
  SessionInfo,
} from '../../types/settings';
import {
  mockUserSettings,
  mockSystemStatus,
  mockSessionInfo,
} from '../../data/mock/settingsData';

/* ──────────────────────────────────────────────────────────────────────────────
 *  Settings API Service
 *
 *  Provides read/write endpoints for presentation settings, user preferences,
 *  system status metadata, and security session info.
 * ────────────────────────────────────────────────────────────────────────────── */

const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

function useMock(): boolean {
  return USE_MOCK || authService.isMockAuthEnabled();
}

async function delay(ms = 250): Promise<void> {
  if (useMock()) await new Promise((r) => setTimeout(r, ms));
}

// In-memory persistent state for mock mode session
let localSettingsCache: UserSettings = { ...mockUserSettings };

export const settingsApi = {
  /** GET /api/user/settings */
  async getUserSettings(): Promise<UserSettings> {
    if (useMock()) {
      await delay(200);
      return { ...localSettingsCache };
    }
    const { data } = await apiClient.get<UserSettings>('/api/user/settings');
    localSettingsCache = data;
    return data;
  },

  /** PATCH /api/user/settings */
  async updateUserSettings(updates: Partial<UserSettings>): Promise<UserSettings> {
    if (useMock()) {
      await delay(300);
      localSettingsCache = {
        ...localSettingsCache,
        ...updates,
        analysis: updates.analysis ? { ...localSettingsCache.analysis, ...updates.analysis } : localSettingsCache.analysis,
        evidence: updates.evidence ? { ...localSettingsCache.evidence, ...updates.evidence } : localSettingsCache.evidence,
        notifications: updates.notifications ? { ...localSettingsCache.notifications, ...updates.notifications } : localSettingsCache.notifications,
      };
      return { ...localSettingsCache };
    }
    const { data } = await apiClient.patch<UserSettings>('/api/user/settings', updates);
    localSettingsCache = data;
    return data;
  },

  /** GET /api/system/status */
  async getSystemStatus(): Promise<OracleSystemStatus> {
    if (useMock()) {
      await delay(150);
      return mockSystemStatus;
    }
    const { data } = await apiClient.get<OracleSystemStatus>('/api/system/status');
    return data;
  },

  /** GET /api/user/session */
  async getSessionInfo(): Promise<SessionInfo> {
    if (useMock()) {
      await delay(150);
      return mockSessionInfo;
    }
    const { data } = await apiClient.get<SessionInfo>('/api/user/session');
    return data;
  },
};
