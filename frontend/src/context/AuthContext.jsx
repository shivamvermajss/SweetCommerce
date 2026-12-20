import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { isValidEmail, normalizeIndianPhone } from '../utils/authValidation.js';

export const AuthContext = createContext(null);

export const AUTH_STORAGE_KEY = 'ramesh_sweet_shop_auth_preview_v1';

export const AUTH_STATUSES = {
  IDLE: 'idle',
  LOADING: 'loading',
  AUTHENTICATED: 'authenticated',
  UNAUTHENTICATED: 'unauthenticated',
  EXPIRED: 'expired',
};

function isBrowserStorageAvailable(storageType) {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const storage = window[storageType];
    if (!storage) {
      return false;
    }
    const probeKey = '__rss_auth_probe__';
    storage.setItem(probeKey, '1');
    storage.removeItem(probeKey);
    return true;
  } catch {
    return false;
  }
}

function readStoredPreviewSession() {
  if (typeof window === 'undefined') {
    return null;
  }

  for (const storageType of ['localStorage', 'sessionStorage']) {
    if (!isBrowserStorageAvailable(storageType)) {
      continue;
    }
    try {
      const raw = window[storageType].getItem(AUTH_STORAGE_KEY);
      if (!raw) {
        continue;
      }
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.user?.fullName) {
        return {
          user: parsed.user,
          rememberMe: storageType === 'localStorage',
        };
      }
    } catch {
      // Ignore malformed storage entries safely
    }
  }

  return null;
}

function writeStoredPreviewSession(user, rememberMe = false) {
  if (typeof window === 'undefined') {
    return;
  }

  clearStoredPreviewSession();
  const targetStorage = rememberMe ? 'localStorage' : 'sessionStorage';
  if (!isBrowserStorageAvailable(targetStorage)) {
    return;
  }

  try {
    window[targetStorage].setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        user,
        savedAt: new Date().toISOString(),
      }),
    );
  } catch {
    // Graceful degradation under quota / privacy mode
  }
}

function clearStoredPreviewSession() {
  if (typeof window === 'undefined') {
    return;
  }

  for (const storageType of ['localStorage', 'sessionStorage']) {
    if (!isBrowserStorageAvailable(storageType)) {
      continue;
    }
    try {
      window[storageType].removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage cleanup errors safely
    }
  }
}

function derivePreviewUserFromIdentifier(identifier = '') {
  const trimmed = String(identifier ?? '').trim();
  const identifierIsEmail = isValidEmail(trimmed);

  let derivedName = 'Valued Customer';
  if (identifierIsEmail) {
    const localPart = trimmed.split('@')[0] || '';
    const words = localPart
      .replace(/[._-]+/g, ' ')
      .replace(/\d+/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length > 0) {
      derivedName = words
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    }
  } else {
    const normalized = normalizeIndianPhone(trimmed);
    const tail = normalized.slice(-4);
    derivedName = tail ? `Customer ${tail}` : 'Valued Customer';
  }

  return {
    id: 'preview-customer',
    fullName: derivedName,
    name: derivedName,
    email: identifierIsEmail ? trimmed : '',
    phone: identifierIsEmail ? '' : normalizeIndianPhone(trimmed),
    role: 'customer',
  };
}

function normalizeUserObject(candidate) {
  if (!candidate || typeof candidate !== 'object') {
    return null;
  }
  const fullName = String(candidate.fullName || candidate.name || '').trim();
  if (!fullName) {
    return null;
  }
  return {
    id: candidate.id || 'preview-customer',
    fullName,
    name: fullName,
    email: String(candidate.email || '').trim(),
    phone: String(candidate.phone || '').trim(),
    role: candidate.role || 'customer',
  };
}

/**
 * Global customer authentication context provider.
 * Implements all 5 customer auth states (logged-in, logged-out, loading,
 * invalid credentials, session expiry) in UI preview mode until Phases 12 & 16.
 */
export function AuthProvider({
  children,
  initialUser = undefined,
  initialStatus = undefined,
  initialError = null,
  simulatedDelayMs = 220,
}) {
  const initialSnapshot = useMemo(() => {
    const explicitUser = normalizeUserObject(initialUser);
    if (explicitUser) {
      return {
        user: explicitUser,
        status: initialStatus || AUTH_STATUSES.AUTHENTICATED,
        rememberMe: false,
      };
    }

    if (initialStatus) {
      return {
        user: null,
        status: initialStatus,
        rememberMe: false,
      };
    }

    const stored = readStoredPreviewSession();
    if (stored?.user) {
      const normalizedStored = normalizeUserObject(stored.user);
      if (normalizedStored) {
        return {
          user: normalizedStored,
          status: AUTH_STATUSES.AUTHENTICATED,
          rememberMe: stored.rememberMe,
        };
      }
    }

    return {
      user: null,
      status: AUTH_STATUSES.UNAUTHENTICATED,
      rememberMe: false,
    };
  }, [initialStatus, initialUser]);

  const [user, setUser] = useState(initialSnapshot.user);
  const [status, setStatus] = useState(initialSnapshot.status);
  const [authError, setAuthError] = useState(initialError || null);
  const rememberMeRef = useRef(initialSnapshot.rememberMe);
  const isMountedRef = useRef(true);
  const pendingTimerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (pendingTimerRef.current) {
        clearTimeout(pendingTimerRef.current);
      }
    };
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const waitPreviewDelay = useCallback(
    () =>
      new Promise((resolve) => {
        if (pendingTimerRef.current) {
          clearTimeout(pendingTimerRef.current);
        }
        const delay = Math.max(0, Number(simulatedDelayMs) || 0);
        if (delay === 0) {
          resolve();
          return;
        }
        pendingTimerRef.current = setTimeout(() => {
          pendingTimerRef.current = null;
          resolve();
        }, delay);
      }),
    [simulatedDelayMs],
  );

  const login = useCallback(
    async ({
      identifier = '',
      password = '',
      rememberMe = false,
      simulateInvalidCredentials = false,
    } = {}) => {
      setAuthError(null);
      setStatus(AUTH_STATUSES.LOADING);

      await waitPreviewDelay();

      if (!isMountedRef.current) {
        return { ok: false, error: 'Authentication cancelled.' };
      }

      const trimmedIdentifier = String(identifier ?? '').trim();
      const rawPassword = String(password ?? '');

      const shouldFail =
        Boolean(simulateInvalidCredentials) ||
        rawPassword.toLowerCase() === 'wrongpass' ||
        trimmedIdentifier.toLowerCase() === 'invalid@example.com';

      if (shouldFail || !trimmedIdentifier || !rawPassword.trim()) {
        const message =
          'Invalid email/mobile number or password. Please check your credentials and try again.';
        clearStoredPreviewSession();
        setUser(null);
        setStatus(AUTH_STATUSES.UNAUTHENTICATED);
        setAuthError(message);
        return { ok: false, error: message };
      }

      const previewUser = derivePreviewUserFromIdentifier(trimmedIdentifier);
      rememberMeRef.current = Boolean(rememberMe);
      writeStoredPreviewSession(previewUser, rememberMeRef.current);
      setUser(previewUser);
      setStatus(AUTH_STATUSES.AUTHENTICATED);
      setAuthError(null);

      return { ok: true, user: previewUser };
    },
    [waitPreviewDelay],
  );

  const register = useCallback(
    async ({
      fullName = '',
      phone = '',
      email = '',
      password = '',
    } = {}) => {
      setAuthError(null);
      setStatus(AUTH_STATUSES.LOADING);

      await waitPreviewDelay();

      if (!isMountedRef.current) {
        return { ok: false, error: 'Registration cancelled.' };
      }

      const cleanName = String(fullName ?? '').trim();
      const cleanEmail = String(email ?? '').trim();
      const cleanPhone = normalizeIndianPhone(phone);

      if (!cleanName || !cleanEmail || !password) {
        const message = 'Please complete all required registration fields.';
        setUser(null);
        setStatus(AUTH_STATUSES.UNAUTHENTICATED);
        setAuthError(message);
        return { ok: false, error: message };
      }

      const previewUser = {
        id: 'preview-customer',
        fullName: cleanName,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: 'customer',
      };

      rememberMeRef.current = false;
      writeStoredPreviewSession(previewUser, false);
      setUser(previewUser);
      setStatus(AUTH_STATUSES.AUTHENTICATED);
      setAuthError(null);

      return { ok: true, user: previewUser };
    },
    [waitPreviewDelay],
  );

  const logout = useCallback(() => {
    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    clearStoredPreviewSession();
    rememberMeRef.current = false;
    setUser(null);
    setAuthError(null);
    setStatus(AUTH_STATUSES.UNAUTHENTICATED);
  }, []);

  const triggerSessionExpiry = useCallback((message = null) => {
    if (pendingTimerRef.current) {
      clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    clearStoredPreviewSession();
    rememberMeRef.current = false;
    setUser(null);
    setAuthError(message);
    setStatus(AUTH_STATUSES.EXPIRED);
  }, []);

  const updateProfile = useCallback((partialProfile = {}) => {
    setUser((prevUser) => {
      const base = prevUser || {
        id: 'preview-customer',
        fullName: '',
        name: '',
        email: '',
        phone: '',
        role: 'customer',
      };

      const nextName = String(
        partialProfile.fullName ?? partialProfile.name ?? base.fullName ?? '',
      ).trim();

      const updatedUser = {
        ...base,
        ...partialProfile,
        fullName: nextName || base.fullName,
        name: nextName || base.name,
        email:
          partialProfile.email !== undefined
            ? String(partialProfile.email).trim()
            : base.email,
        phone:
          partialProfile.phone !== undefined
            ? normalizeIndianPhone(partialProfile.phone)
            : base.phone,
      };

      writeStoredPreviewSession(updatedUser, rememberMeRef.current);
      return updatedUser;
    });
  }, []);

  const isAuthenticated = Boolean(
    user && status === AUTH_STATUSES.AUTHENTICATED,
  );
  const isLoading = status === AUTH_STATUSES.LOADING;
  const isSessionExpired = status === AUTH_STATUSES.EXPIRED;

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated,
      isLoading,
      isSessionExpired,
      authError,
      login,
      register,
      logout,
      triggerSessionExpiry,
      clearAuthError,
      updateProfile,
    }),
    [
      user,
      status,
      isAuthenticated,
      isLoading,
      isSessionExpired,
      authError,
      login,
      register,
      logout,
      triggerSessionExpiry,
      clearAuthError,
      updateProfile,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
