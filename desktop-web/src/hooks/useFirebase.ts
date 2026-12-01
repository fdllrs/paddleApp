import { useState, useEffect } from 'react';
import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, type User, type Auth } from 'firebase/auth';
import googleServices from '../../google-services.json';
import { API_BASE_URL } from '../config';

interface UserProfile {
  id: string;
  displayName: string;
  division: number;
  firebaseUid: string;
  role: string;
}

// Helper to initialize/get Firebase Auth instance dynamically
const initFirebase = async () => {
  const apiKey = googleServices.client[0].api_key[0].current_key;
  const appId = googleServices.client[0].client_info.mobilesdk_app_id;
  const projectId = googleServices.project_info.project_id;
  const storageBucket = googleServices.project_info.storage_bucket;
  const messagingSenderId = googleServices.project_info.project_number;

  const firebaseConfig = {
    apiKey,
    authDomain: `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket,
    messagingSenderId,
    appId
  };

  const apps = getApps();
  const existingApp = apps.find(app => app.name === '[DEFAULT]');
  
  if (existingApp) {
    await deleteApp(existingApp);
  }

  const app = initializeApp(firebaseConfig);
  return getAuth(app);
};

export function useFirebase() {
  const [token, setToken] = useState<string>('');
  const [auth, setAuth] = useState<Auth | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [needsUserOnboard, setNeedsUserOnboard] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Retrieve a fresh token from the current logged-in user
  const getFreshToken = async (): Promise<string> => {
    if (!auth || !auth.currentUser) return '';
    try {
      const idToken = await auth.currentUser.getIdToken();
      setToken(idToken);
      return idToken;
    } catch (err) {
      console.error('Error refreshing token:', err);
      return '';
    }
  };

  // Initialize Firebase dynamically on mount
  useEffect(() => {
    let active = true;
    const setupFirebase = async () => {
      try {
        const authObj = await initFirebase();
        if (active) {
          setAuth(authObj);
          if (authObj) {
            authObj.onAuthStateChanged((currentUser: User | null) => {
              if (active) {
                setUser(currentUser);
                if (currentUser) {
                  currentUser.getIdToken().then((idToken) => {
                    setToken(idToken);
                    setAuthLoading(false);
                  }).catch(err => {
                    console.error('Error getting token:', err);
                    setAuthLoading(false);
                  });
                } else {
                  setToken('');
                  setAuthLoading(false);
                }
              }
            });
          } else {
            setAuthLoading(false);
          }
        }
      } catch (err) {
        console.error('Firebase setup failed:', err);
        if (active) {
          setAuthLoading(false);
        }
      }
    };
    setupFirebase();
    return () => {
      active = false;
    };
  }, []);

  // Fetch user profile from backend when token changes
  useEffect(() => {
    let active = true;
    const fetchProfile = async () => {
      if (authLoading) return;
      if (!token) {
        if (active) {
          setCurrentUserProfile(null);
          setNeedsUserOnboard(false);
        }
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/users/me`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!active) return;
        if (response.ok) {
          const data = await response.json();
          setCurrentUserProfile(data);
          setNeedsUserOnboard(false);
        } else if (response.status === 404) {
          if (user) {
            try {
              const nameToUse = user.displayName || user.email || 'Admin User';
              const onboardRes = await fetch(`${API_BASE_URL}/api/users/onboard`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ displayName: nameToUse, division: 1 })
              });
              if (onboardRes.ok && active) {
                const profileRes = await fetch(`${API_BASE_URL}/api/users/me`, {
                  headers: {
                    'Authorization': `Bearer ${token}`
                  }
                });
                if (profileRes.ok && active) {
                  const profileData = await profileRes.json();
                  setCurrentUserProfile(profileData);
                  setNeedsUserOnboard(false);
                  return;
                }
              }
            } catch (onboardErr) {
              console.error('Failed to auto-onboard user profile:', onboardErr);
            }
          }
          setCurrentUserProfile(null);
          setNeedsUserOnboard(true);
        } else {
          setCurrentUserProfile(null);
          setNeedsUserOnboard(false);
        }
      } catch (err) {
        console.error('Error fetching user profile:', err);
      }
    };
    fetchProfile();
    return () => {
      active = false;
    };
  }, [token, authLoading, user]);

  const handleGoogleSignIn = async () => {
    if (!auth) {
      setError('Firebase not initialized.');
      return;
    }
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken(true);
      setToken(idToken);
      return result.user;
    } catch (err: unknown) {
      console.error('Google sign in error:', err);
      const errMsg = err instanceof Error ? err.message : 'Google Sign-in failed.';
      setError(errMsg);
      throw err;
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    setError(null);
    try {
      await signOut(auth);
      setToken('');
      setUser(null);
      setCurrentUserProfile(null);
      setNeedsUserOnboard(false);
    } catch (err: unknown) {
      console.error('Sign out error:', err);
      const errMsg = err instanceof Error ? err.message : 'Sign out failed.';
      setError(errMsg);
      throw err;
    }
  };

  const handleUserOnboard = async (displayName: string, division: number) => {
    if (!auth || !auth.currentUser) return;
    setError(null);
    try {
      const freshToken = await auth.currentUser.getIdToken();
      setToken(freshToken);
      const response = await fetch(`${API_BASE_URL}/api/users/onboard`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${freshToken}`
        },
        body: JSON.stringify({ displayName, division })
      });
      if (response.ok) {
        const profileRes = await fetch(`${API_BASE_URL}/api/users/me`, {
          headers: {
            'Authorization': `Bearer ${freshToken}`
          }
        });
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setCurrentUserProfile(profileData);
          setNeedsUserOnboard(false);
        }
      } else {
        const errData = await response.json().catch(() => ({}));
        setError(errData.error || 'Failed to onboard user');
        throw new Error('Onboarding failed');
      }
    } catch (err: unknown) {
      console.error('User onboarding error:', err);
      const errMsg = err instanceof Error ? err.message : 'User onboarding failed.';
      setError(errMsg);
      throw err;
    }
  };

  return {
    auth,
    user,
    token,
    setToken,
    needsUserOnboard,
    authLoading,
    currentUserProfile,
    error,
    setError,
    handleGoogleSignIn,
    handleSignOut,
    handleUserOnboard,
    getFreshToken
  };
}
