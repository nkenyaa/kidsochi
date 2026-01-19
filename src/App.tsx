import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Guest Pages
import Index from "./pages/Index";
import Programs from "./pages/Programs";
import News from "./pages/News";
import Gallery from "./pages/Gallery";
import Contacts from "./pages/Contacts";
import Apply from "./pages/Apply";
import Login from "./pages/Login";

// Dashboard Pages (Parent/Student)
import Dashboard from "./pages/dashboard/Dashboard";
import Schedule from "./pages/dashboard/Schedule";
import Homework from "./pages/dashboard/Homework";
import Chat from "./pages/dashboard/Chat";
import Profile from "./pages/dashboard/Profile";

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

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Guest Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/programs" element={<Programs />} />
          <Route path="/programs/:slug" element={<Programs />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:slug" element={<News />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/apply" element={<Apply />} />
          <Route path="/login" element={<Login />} />

          {/* Dashboard Routes (Parent/Student) */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/homework" element={<Homework />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/profile" element={<Profile />} />

          {/* Teacher Routes */}
          <Route path="/teacher/classes" element={<TeacherClasses />} />
          <Route path="/teacher/schedule" element={<TeacherSchedule />} />
          <Route path="/teacher/homework" element={<TeacherHomework />} />
          <Route path="/teacher/chats" element={<TeacherChats />} />
          <Route path="/teacher/content" element={<TeacherContent />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/branches" element={<AdminBranches />} />
          <Route path="/admin/news" element={<AdminNews />} />
          <Route path="/admin/schedule" element={<AdminSchedule />} />
          <Route path="/admin/albums" element={<AdminAlbums />} />
          <Route path="/admin/faq" element={<AdminFAQ />} />
          <Route path="/admin/notifications" element={<AdminNotifications />} />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
