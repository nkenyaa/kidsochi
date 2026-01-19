# Kids Academy — QA Checklist

## PWA & Installation
- [ ] App manifest loads correctly (`/manifest.webmanifest`)
- [ ] Service worker registers on page load
- [ ] Install prompt appears on Android Chrome
- [ ] iOS "Add to Home Screen" instructions work
- [ ] App launches in standalone mode after install
- [ ] Offline mode shows cached pages
- [ ] App icon appears correctly on home screen

## Performance
- [ ] Lighthouse Performance score ≥ 90
- [ ] First Contentful Paint < 1.5s
- [ ] Largest Contentful Paint < 2.5s
- [ ] Code splitting works (lazy-loaded routes)
- [ ] Images are optimized and lazy-loaded
- [ ] Fonts load with `font-display: swap`
- [ ] No layout shifts (CLS < 0.1)

## Accessibility
- [ ] All interactive elements are keyboard accessible
- [ ] Focus states are visible
- [ ] Color contrast ratio ≥ 4.5:1 for text
- [ ] Images have descriptive alt attributes
- [ ] Form inputs have associated labels
- [ ] ARIA labels on icon-only buttons
- [ ] Screen reader navigation works
- [ ] Skip to content link available

## Error Handling
- [ ] ErrorBoundary catches component crashes
- [ ] Network errors show retry option
- [ ] Empty states display helpful messages
- [ ] 404 page is user-friendly
- [ ] Form validation shows clear errors

## Authentication & Authorization
- [ ] Login/logout flow works
- [ ] Protected routes redirect unauthenticated users
- [ ] Role-based access works (parent/student/teacher/admin)
- [ ] Session persists across page refreshes
- [ ] Onboarding flow completes successfully

## Core Features
- [ ] Dashboard loads with correct user data
- [ ] Schedule displays correctly
- [ ] Homework list and details work
- [ ] Chat messaging functions
- [ ] Albums display with consent logic
- [ ] Progress/gamification updates
- [ ] AI Concierge responds appropriately

## Admin Panel
- [ ] User CRUD operations work
- [ ] Branch/Group management works
- [ ] News publishing flow works
- [ ] Schedule editor functions
- [ ] Notification drafts can be sent
- [ ] Consent toggles save correctly
- [ ] Audit log displays entries

## Responsive Design
- [ ] Mobile layout (< 640px) works
- [ ] Tablet layout (640-1024px) works
- [ ] Desktop layout (> 1024px) works
- [ ] Touch interactions work on mobile
- [ ] Bottom navigation visible on mobile
- [ ] Modals/sheets work on all sizes

## Browser Compatibility
- [ ] Chrome (latest)
- [ ] Safari (latest)
- [ ] Firefox (latest)
- [ ] Edge (latest)
- [ ] Safari iOS (latest)
- [ ] Chrome Android (latest)

## Security
- [ ] No sensitive data in localStorage
- [ ] API keys not exposed in client
- [ ] XSS prevention in place
- [ ] CSRF protection configured
- [ ] Secure headers set

## Localization (Russian)
- [ ] All UI text is in Russian
- [ ] Date/time formats are correct
- [ ] Number formats are correct
- [ ] Error messages are in Russian
- [ ] Empty states have Russian text

## Final Polish
- [ ] Typography is consistent
- [ ] Spacing follows design system
- [ ] Glass surfaces render correctly
- [ ] Animations are smooth
- [ ] Micro-interactions feel premium
- [ ] Dark mode works (if enabled)
- [ ] Loading skeletons appear during data fetch
