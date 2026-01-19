import { onCLS, onLCP, onFCP, onTTFB, onINP, type Metric } from 'web-vitals';

type VitalsMetric = {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
};

// Send metrics to analytics endpoint or console in development
const sendToAnalytics = (metric: Metric) => {
  const vitalsData: VitalsMetric = {
    name: metric.name,
    value: metric.value,
    rating: metric.rating,
    delta: metric.delta,
    id: metric.id,
  };

  // Log in development
  if (import.meta.env.DEV) {
    console.log('[Web Vitals]', vitalsData.name, {
      value: Math.round(vitalsData.value),
      rating: vitalsData.rating,
    });
    return;
  }

  // In production, you can send to your analytics service
  // Example: Google Analytics, custom endpoint, etc.
  
  // Option 1: Send to Google Analytics (if gtag is available)
  if (typeof window !== 'undefined' && 'gtag' in window) {
    (window as any).gtag('event', vitalsData.name, {
      event_category: 'Web Vitals',
      event_label: vitalsData.id,
      value: Math.round(vitalsData.name === 'CLS' ? vitalsData.value * 1000 : vitalsData.value),
      non_interaction: true,
    });
  }

  // Option 2: Send to custom analytics endpoint
  // Uncomment and configure your endpoint:
  /*
  const body = JSON.stringify({
    ...vitalsData,
    url: window.location.href,
    timestamp: Date.now(),
  });

  // Use sendBeacon for reliability
  if (navigator.sendBeacon) {
    navigator.sendBeacon('/api/analytics/vitals', body);
  } else {
    fetch('/api/analytics/vitals', {
      body,
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  */

  // Option 3: Store in localStorage for debugging
  try {
    const stored = JSON.parse(localStorage.getItem('web-vitals') || '[]');
    stored.push({
      ...vitalsData,
      timestamp: Date.now(),
      url: window.location.pathname,
    });
    // Keep last 50 entries
    if (stored.length > 50) stored.shift();
    localStorage.setItem('web-vitals', JSON.stringify(stored));
  } catch {
    // Ignore storage errors
  }
};

// Initialize Web Vitals monitoring
export const initWebVitals = () => {
  // Core Web Vitals
  onCLS(sendToAnalytics);  // Cumulative Layout Shift
  onLCP(sendToAnalytics);  // Largest Contentful Paint
  onINP(sendToAnalytics);  // Interaction to Next Paint (replaces FID)
  
  // Additional metrics
  onFCP(sendToAnalytics);  // First Contentful Paint
  onTTFB(sendToAnalytics); // Time to First Byte
};

// Helper to get stored vitals for debugging
export const getStoredVitals = (): VitalsMetric[] => {
  try {
    return JSON.parse(localStorage.getItem('web-vitals') || '[]');
  } catch {
    return [];
  }
};

// Helper to clear stored vitals
export const clearStoredVitals = () => {
  localStorage.removeItem('web-vitals');
};

// Thresholds for Core Web Vitals (for reference)
export const VITALS_THRESHOLDS = {
  LCP: { good: 2500, poor: 4000 },    // milliseconds
  INP: { good: 200, poor: 500 },      // milliseconds
  CLS: { good: 0.1, poor: 0.25 },     // score
  FCP: { good: 1800, poor: 3000 },    // milliseconds
  TTFB: { good: 800, poor: 1800 },    // milliseconds
};
