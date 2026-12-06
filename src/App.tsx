import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import NotFound from "./pages/NotFound";
import CustomCursor from "./components/ui/CustomCursor";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";
import Login from "./pages/admin/Login";
import AdminLayout from "./pages/admin/AdminLayout";
import JourneyManager from "./pages/admin/JourneyManager";

import JourneyDetail from "./pages/JourneyDetail";
import { lazy, Suspense } from "react";

// The 3D city is code-split so three.js loads only where it is used.
const City = lazy(() => import("./pages/City"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <CustomCursor />
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/journey/:slug" element={<JourneyDetail />} />
            <Route
              path="/"
              element={
                <Suspense fallback={<div className="fixed inset-0 bg-[#ece6e0]" />}>
                  <City />
                </Suspense>
              }
            />
            <Route path="/city" element={<Navigate to="/" replace />} />
            
            {/* Admin Routes */}
            <Route path="/admin/login" element={<Login />} />
            <Route path="/admin" element={<ProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route index element={<JourneyManager />} />
                <Route path="journeys" element={<JourneyManager />} />
                {/* Future: <Route path="projects" element={<ProjectManager />} /> */}
              </Route>
            </Route>

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
