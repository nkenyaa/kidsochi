import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

// Defer non-critical initialization
const deferNonCritical = (callback: () => void) => {
  if ('requestIdleCallback' in window) {
    requestIdleCallback(callback, { timeout: 2000 });
  } else {
    setTimeout(callback, 100);
  }
};

// Render app immediately
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Defer non-critical tasks
deferNonCritical(() => {
  // Initialize Web Vitals monitoring
  import('./lib/web-vitals').then(({ initWebVitals }) => {
    initWebVitals();
  });

  // Preload likely next pages after initial render
  const prefetchRoutes = ['/programs', '/apply', '/contacts'];
  prefetchRoutes.forEach(route => {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = route;
    document.head.appendChild(link);
  });
});
