import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProtectedRoute, GuestRoute, PublicRoute } from "./components/auth/ProtectedRoute";

// Guest/Public Pages
import Index from "./pages/Index";
import Programs from "./pages/Programs";
import News from "./pages/News";
import Gallery from "./pages/Gallery";
import Contacts from "./pages/Contacts";
import Apply from "./pages/Apply";
import Auth from "./pages/Auth";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";

// Onboarding
import ParentOnboarding from "./pages/onboarding/ParentOnboarding";
import StudentOnboarding from "./pages/onboarding/StudentOnboarding";
import TeacherOnboarding from "./pages/onboarding/TeacherOnboarding";
import AdminOnboarding from "./pages/onboarding/AdminOnboarding";

// Dashboard Pages (Parent/Student)
import Dashboard from "./pages/dashboard/Dashboard";
import Schedule from "./pages/dashboard/Schedule";
import Homework from "./pages/dashboard/Homework";
import Chat from "./pages/dashboard/Chat";
import Profile from "./pages/dashboard/Profile";
import Notifications from "./pages/dashboard/Notifications";
import NotificationSettings from "./pages/dashboard/NotificationSettings";
import DashboardAlbums from "./pages/dashboard/Albums";
import Progress from "./pages/dashboard/Progress";

// Teacher Pages
import TeacherAlbums from "./pages/teacher/Albums";

// Teacher Pages
import TeacherClasses from "./pages/teacher/Classes";
import TeacherSchedule from "./pages/teacher/Schedule";
import TeacherHomework from "./pages/teacher/Homework";
import TeacherChats from "./pages/teacher/Chats";
import TeacherContent from "./pages/teacher/Content";

// Admin Pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminUsers from "./pages/admin/Users";
import AdminBranches from "./pages/admin/Branches";
import AdminNews from "./pages/admin/News";
import AdminSchedule from "./pages/admin/Schedule";
import AdminAlbums from "./pages/admin/Albums";
import AdminFAQ from "./pages/admin/FAQ";
import AdminNotifications from "./pages/admin/Notifications";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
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
              <ProtectedRoute allowedRoles={['admin']} requireOnboarding={false}>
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
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/users" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsers />
              </ProtectedRoute>
            } />
            <Route path="/admin/branches" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminBranches />
              </ProtectedRoute>
            } />
            <Route path="/admin/news" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminNews />
              </ProtectedRoute>
            } />
            <Route path="/admin/schedule" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminSchedule />
              </ProtectedRoute>
            } />
            <Route path="/admin/albums" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminAlbums />
              </ProtectedRoute>
            } />
            <Route path="/admin/faq" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminFAQ />
              </ProtectedRoute>
            } />
            <Route path="/admin/notifications" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminNotifications />
              </ProtectedRoute>
            } />

            {/* Catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
