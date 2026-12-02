import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { apiClient } from '../api/client';
import { useAuth } from './AuthContext';

interface StudyTrackerContextType {
  recordActivity: (activityType: string, seconds: number, subject?: string, topic?: string) => Promise<void>;
  isTracking: boolean;
  totalStudySeconds: number;
}

const StudyTrackerContext = createContext<StudyTrackerContextType | undefined>(undefined);

// Learning activity routes where active study should be measured
const TRACKED_PATHS = ['/chat', '/quiz', '/documents', '/translate'];

export const StudyTrackerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();

  const [isTracking, setIsTracking] = useState(false);
  const [totalStudySeconds, setTotalStudySeconds] = useState(0);

  // References to keep track without causing unnecessary re-renders
  const accumulatedSecondsRef = useRef(0);
  const lastActiveTimestampRef = useRef(Date.now());
  const isUserActiveRef = useRef(true);
  const isDocumentVisibleRef = useRef(typeof document !== 'undefined' ? !document.hidden : true);
  const isWindowFocusedRef = useRef(typeof window !== 'undefined' ? document.hasFocus() : true);
  const isSubmittingRef = useRef(false);

  // Determine current activity type based on path
  const getActivityTypeForPath = useCallback((pathname: string) => {
    if (pathname.startsWith('/chat')) return 'chat';
    if (pathname.startsWith('/quiz')) return 'quiz';
    if (pathname.startsWith('/documents')) return 'document';
    if (pathname.startsWith('/translate')) return 'translation';
    return 'study';
  }, []);

  // Flush accumulated active seconds to backend
  const flushSession = useCallback(async (forcedSeconds?: number) => {
    if (!user || isSubmittingRef.current) return;

    const secondsToFlush = forcedSeconds !== undefined ? forcedSeconds : accumulatedSecondsRef.current;
    if (secondsToFlush < 2) return; // Do not submit trivial sub-2s noise

    isSubmittingRef.current = true;
    try {
      // Reset accumulated seconds immediately to prevent double-counting
      accumulatedSecondsRef.current = 0;
      
      const currentPath = window.location.pathname;
      const activityType = getActivityTypeForPath(currentPath);

      const res = await apiClient.post<{ status: string; total_study_seconds: number }>(
        '/learning/activity',
        {
          activity_type: activityType,
          duration_seconds: secondsToFlush,
          subject: 'General Study',
          topic: activityType.charAt(0).toUpperCase() + activityType.slice(1)
        }
      );

      if (res && typeof res.total_study_seconds === 'number') {
        setTotalStudySeconds(res.total_study_seconds);
      }
    } catch (err) {
      console.warn('Study time sync postponed:', err);
      // Restore failed unsaved seconds (capped to prevent runaway build-up)
      accumulatedSecondsRef.current = Math.min(accumulatedSecondsRef.current + secondsToFlush, 7200);
    } finally {
      isSubmittingRef.current = false;
    }
  }, [user, getActivityTypeForPath]);

  // Explicit record function if pages trigger milestone completions
  const recordActivity = useCallback(async (activityType: string, seconds: number, subject?: string, topic?: string) => {
    if (!user || seconds <= 0) return;
    try {
      const res = await apiClient.post<{ status: string; total_study_seconds: number }>(
        '/learning/activity',
        {
          activity_type: activityType,
          duration_seconds: seconds,
          subject: subject || 'General Study',
          topic: topic || activityType
        }
      );
      if (res && typeof res.total_study_seconds === 'number') {
        setTotalStudySeconds(res.total_study_seconds);
      }
    } catch (err) {
      console.error('Failed to log activity completion:', err);
    }
  }, [user]);

  // Main ticker effect: runs every second
  useEffect(() => {
    const isTrackedRoute = TRACKED_PATHS.some(p => location.pathname.startsWith(p));
    const canTrack = Boolean(user) && isTrackedRoute;
    setIsTracking(canTrack);

    if (!canTrack) {
      // If navigated away from a learning route, immediately flush pending seconds
      if (accumulatedSecondsRef.current >= 2) {
        flushSession();
      }
      return;
    }

    // Reset timestamp when tracking begins
    lastActiveTimestampRef.current = Date.now();
    isUserActiveRef.current = true;

    // Listen to user activity (mouse, key, touch, scroll)
    const onUserInteraction = () => {
      lastActiveTimestampRef.current = Date.now();
      isUserActiveRef.current = true;
    };

    const onVisibilityChange = () => {
      isDocumentVisibleRef.current = !document.hidden;
      if (document.hidden) {
        isUserActiveRef.current = false;
        // When tab is hidden, flush accumulated time
        if (accumulatedSecondsRef.current >= 2) {
          flushSession();
        }
      } else {
        lastActiveTimestampRef.current = Date.now();
      }
    };

    const onWindowFocus = () => {
      isWindowFocusedRef.current = true;
      lastActiveTimestampRef.current = Date.now();
    };

    const onWindowBlur = () => {
      isWindowFocusedRef.current = false;
      if (accumulatedSecondsRef.current >= 2) {
        flushSession();
      }
    };

    window.addEventListener('mousemove', onUserInteraction, { passive: true });
    window.addEventListener('keydown', onUserInteraction, { passive: true });
    window.addEventListener('mousedown', onUserInteraction, { passive: true });
    window.addEventListener('touchstart', onUserInteraction, { passive: true });
    window.addEventListener('scroll', onUserInteraction, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onWindowFocus);
    window.addEventListener('blur', onWindowBlur);

    // Periodic 1-second timer
    const interval = setInterval(() => {
      const now = Date.now();
      const timeSinceLastInteraction = now - lastActiveTimestampRef.current;
      
      // Idle timeout threshold: 60 seconds of no user interaction pauses tracking
      const isIdle = timeSinceLastInteraction > 60000;
      const isWindowValid = isDocumentVisibleRef.current && isWindowFocusedRef.current;

      if (!isIdle && isWindowValid) {
        accumulatedSecondsRef.current += 1;

        // Auto-save every 30 seconds of active learning
        if (accumulatedSecondsRef.current >= 30) {
          flushSession();
        }
      }
    }, 1000);

    // Handle browser unload / navigation
    const handleBeforeUnload = () => {
      if (accumulatedSecondsRef.current >= 2 && user) {
        const token = localStorage.getItem('token');
        const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
        const payload = JSON.stringify({
          activity_type: getActivityTypeForPath(window.location.pathname),
          duration_seconds: accumulatedSecondsRef.current,
          subject: 'General Study',
          topic: 'Session Exit'
        });

        // Use keepalive fetch which completes even as window unloads
        fetch(`${baseUrl}/api/learning/activity`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
          },
          body: payload,
          keepalive: true
        }).catch(() => {});
        accumulatedSecondsRef.current = 0;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('mousemove', onUserInteraction);
      window.removeEventListener('keydown', onUserInteraction);
      window.removeEventListener('mousedown', onUserInteraction);
      window.removeEventListener('touchstart', onUserInteraction);
      window.removeEventListener('scroll', onUserInteraction);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onWindowFocus);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('beforeunload', handleBeforeUnload);

      // Flush when leaving this route
      if (accumulatedSecondsRef.current >= 2) {
        flushSession();
      }
    };
  }, [location.pathname, user, flushSession, getActivityTypeForPath]);

  return (
    <StudyTrackerContext.Provider value={{ recordActivity, isTracking, totalStudySeconds }}>
      {children}
    </StudyTrackerContext.Provider>
  );
};

export const useStudyTracker = () => {
  const context = useContext(StudyTrackerContext);
  if (!context) {
    throw new Error('useStudyTracker must be used within a StudyTrackerProvider');
  }
  return context;
};
