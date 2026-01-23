import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute, GuestRoute, PublicRoute } from "./components/auth/ProtectedRoute";
import { ErrorBoundary } from "./components/error/ErrorBoundary";
import { PageSkeleton } from "./components/ui/loading-skeleton";

// Guest/Public Pages - Keep Index eagerly loaded for LCP, lazy load others
import Index from "./pages/Index";
const Programs = lazy(() => import("./pages/Programs"));
const News = lazy(() => import("./pages/News"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Contacts = lazy(() => import("./pages/Contacts"));
const Apply = lazy(() => import("./pages/Apply"));
const Auth = lazy(() => import("./pages/Auth"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const NotFound = lazy(() => import("./pages/NotFound"));
const About = lazy(() => import("./pages/About"));
const Install = lazy(() => import("./pages/Install"));

// Onboarding - lazy loaded
const ParentOnboarding = lazy(() => import("./pages/onboarding/ParentOnboarding"));
const StudentOnboarding = lazy(() => import("./pages/onboarding/StudentOnboarding"));
const TeacherOnboarding = lazy(() => import("./pages/onboarding/TeacherOnboarding"));
const AdminOnboarding = lazy(() => import("./pages/onboarding/AdminOnboarding"));

// Dashboard Pages (Parent/Student) - lazy loaded
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const Schedule = lazy(() => import("./pages/dashboard/Schedule"));
const Homework = lazy(() => import("./pages/dashboard/Homework"));
const Chat = lazy(() => import("./pages/dashboard/Chat"));
const Profile = lazy(() => import("./pages/dashboard/Profile"));
const Notifications = lazy(() => import("./pages/dashboard/Notifications"));
const NotificationSettings = lazy(() => import("./pages/dashboard/NotificationSettings"));
const DashboardAlbums = lazy(() => import("./pages/dashboard/Albums"));
const Progress = lazy(() => import("./pages/dashboard/Progress"));
const Concierge = lazy(() => import("./pages/dashboard/Concierge"));

// Teacher Pages - lazy loaded
const TeacherAlbums = lazy(() => import("./pages/teacher/Albums"));
const TeacherClasses = lazy(() => import("./pages/teacher/Classes"));
const TeacherSchedule = lazy(() => import("./pages/teacher/Schedule"));
const TeacherHomework = lazy(() => import("./pages/teacher/Homework"));
const TeacherSubmissionReview = lazy(() => import("./pages/teacher/SubmissionReview"));
const TeacherChats = lazy(() => import("./pages/teacher/Chats"));
const TeacherContent = lazy(() => import("./pages/teacher/Content"));

// Admin Pages - lazy loaded
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminUsers = lazy(() => import("./pages/admin/Users"));
const AdminBranches = lazy(() => import("./pages/admin/Branches"));
const AdminNews = lazy(() => import("./pages/admin/News"));
const AdminSchedule = lazy(() => import("./pages/admin/Schedule"));
const AdminAlbums = lazy(() => import("./pages/admin/Albums"));
const AdminFAQ = lazy(() => import("./pages/admin/FAQ"));
const AdminNotifications = lazy(() => import("./pages/admin/Notifications"));
const AdminConsents = lazy(() => import("./pages/admin/Consents"));
const AdminAudit = lazy(() => import("./pages/admin/Audit"));
const AdminRoles = lazy(() => import("./pages/admin/Roles"));
const AdminChildren = lazy(() => import("./pages/admin/Children"));
const AdminTeachers = lazy(() => import("./pages/admin/Teachers"));
const AdminRegistrations = lazy(() => import("./pages/admin/Registrations"));

// Guest Concierge
const GuestConcierge = lazy(() => import("./pages/GuestConcierge"));

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Suspense fallback={<PageSkeleton />}>
              <Routes>
                {/* Public Routes - accessible to everyone */}
                <Route path="/" element={<PublicRoute><Index /></PublicRoute>} />
                <Route path="/programs" element={<PublicRoute><Programs /></PublicRoute>} />
                <Route path="/programs/:slug" element={<PublicRoute><Programs /></PublicRoute>} />
                <Route path="/news" element={<PublicRoute><News /></PublicRoute>} />
                <Route path="/news/:slug" element={<PublicRoute><News /></PublicRoute>} />
                <Route path="/gallery" element={<PublicRoute><Gallery /></PublicRoute>} />
                <Route path="/contacts" element={<PublicRoute><Contacts /></PublicRoute>} />
                <Route path="/apply" element={<PublicRoute><Apply /></PublicRoute>} />
                <Route path="/about" element={<PublicRoute><About /></PublicRoute>} />
                <Route path="/install" element={<PublicRoute><Install /></PublicRoute>} />
                <Route path="/concierge" element={<PublicRoute><GuestConcierge /></PublicRoute>} />
                <Route path="/unauthorized" element={<Unauthorized />} />

            {/* Auth Route - only for guests */}
            <Route path="/auth" element={<GuestRoute><Auth /></GuestRoute>} />
            <Route path="/login" element={<GuestRoute><Auth /></GuestRoute>} />

            {/* Onboarding Routes - auth required, no onboarding check */}
            <Route path="/onboarding/parent" element={
              <ProtectedRoute allowedRoles={['parent']} requireOnboarding={false}>
                <ParentOnboarding />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/student" element={
              <ProtectedRoute allowedRoles={['student']} requireOnboarding={false}>
                <StudentOnboarding />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/teacher" element={
              <ProtectedRoute allowedRoles={['teacher']} requireOnboarding={false}>
                <TeacherOnboarding />
              </ProtectedRoute>
            } />
            <Route path="/onboarding/admin" element={
              <ProtectedRoute allowedRoles={['admin', 'master']} requireOnboarding={false}>
                <AdminOnboarding />
              </ProtectedRoute>
            } />

            {/* Dashboard Routes (Parent/Student) */}
            <Route path="/dashboard" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/schedule" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <Schedule />
              </ProtectedRoute>
            } />
            <Route path="/homework" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <Homework />
              </ProtectedRoute>
            } />
            <Route path="/chat" element={
              <ProtectedRoute allowedRoles={['parent', 'student', 'teacher']}>
                <Chat />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <Notifications />
              </ProtectedRoute>
            } />
            <Route path="/notifications/settings" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <NotificationSettings />
              </ProtectedRoute>
            } />
            <Route path="/gallery/:albumId" element={<PublicRoute><Gallery /></PublicRoute>} />
            <Route path="/albums" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <DashboardAlbums />
              </ProtectedRoute>
            } />
            <Route path="/progress" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <Progress />
              </ProtectedRoute>
            } />

            {/* Teacher Routes */}
            <Route path="/teacher/albums" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherAlbums />
              </ProtectedRoute>
            } />
            <Route path="/teacher/classes" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherClasses />
              </ProtectedRoute>
            } />
            <Route path="/teacher/schedule" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherSchedule />
              </ProtectedRoute>
            } />
            <Route path="/teacher/homework" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherHomework />
              </ProtectedRoute>
            } />
            <Route path="/teacher/homework/:homeworkId/review" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherSubmissionReview />
              </ProtectedRoute>
            } />
            <Route path="/teacher/chats" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherChats />
              </ProtectedRoute>
            } />
            <Route path="/teacher/content" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherContent />
              </ProtectedRoute>
            } />

            {/* Admin Routes */}
            <Route path="/admin" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminUsers />
              </ProtectedRoute>
            } />
            <Route path="/admin/branches" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminBranches />
              </ProtectedRoute>
            } />
            <Route path="/admin/news" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminNews />
              </ProtectedRoute>
            } />
            <Route path="/admin/schedule" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminSchedule />
              </ProtectedRoute>
            } />
            <Route path="/admin/albums" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminAlbums />
              </ProtectedRoute>
            } />
            <Route path="/admin/faq" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminFAQ />
              </ProtectedRoute>
            } />
            <Route path="/admin/notifications" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminNotifications />
              </ProtectedRoute>
            } />
            <Route path="/admin/consents" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminConsents />
              </ProtectedRoute>
            } />
            <Route path="/admin/audit" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminAudit />
              </ProtectedRoute>
            } />
            <Route path="/admin/roles" element={
              <ProtectedRoute allowedRoles={['admin', 'master']} requiredPermission="assign_roles">
                <AdminRoles />
              </ProtectedRoute>
            } />
            <Route path="/admin/children" element={
              <ProtectedRoute allowedRoles={['admin', 'master']} requiredPermission="assign_children">
                <AdminChildren />
              </ProtectedRoute>
            } />
            <Route path="/admin/teachers" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminTeachers />
              </ProtectedRoute>
            } />
            <Route path="/admin/registrations" element={
              <ProtectedRoute allowedRoles={['admin', 'master']}>
                <AdminRegistrations />
              </ProtectedRoute>
            } />

            {/* User Concierge */}
            <Route path="/assistant" element={
              <ProtectedRoute allowedRoles={['parent', 'student']}>
                <Concierge />
              </ProtectedRoute>
            } />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
            </Suspense>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
