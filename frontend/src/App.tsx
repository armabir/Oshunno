import type { ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverTalentPage } from './pages/DiscoverTalentPage';
import { DocsPage } from './pages/DocsPage';
import { ExploreProjectsPage } from './pages/ExploreProjectsPage';
import { LandingPage } from './pages/LandingPage';
import { MyApplicationsPage } from './pages/MyApplicationsPage';
import { MyOrganizationsPage } from './pages/MyOrganizationsPage';
import { MyProfilePage } from './pages/MyProfilePage';
import { MyProjectsPage } from './pages/MyProjectsPage';

function RootRoute() {
  const { isAuthenticated, isLoading } = useMarketplace();
  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return <LandingPage />;
}

function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useMarketplace();
  if (isLoading) return null;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <MarketplaceProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<RootRoute />} />
              <Route path="/welcome" element={<LandingPage />} />
              <Route path="/docs" element={<DocsPage />} />
              <Route element={<AppLayout />}>
                <Route
                  path="/dashboard"
                  element={
                    <RequireAuth>
                      <DashboardPage />
                    </RequireAuth>
                  }
                />
                <Route path="/explore" element={<ExploreProjectsPage />} />
                <Route path="/talent" element={<DiscoverTalentPage />} />
                <Route
                  path="/organizations"
                  element={
                    <RequireAuth>
                      <MyOrganizationsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/my-projects"
                  element={
                    <RequireAuth>
                      <MyProjectsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/applications"
                  element={
                    <RequireAuth>
                      <MyApplicationsPage />
                    </RequireAuth>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <RequireAuth>
                      <MyProfilePage />
                    </RequireAuth>
                  }
                />
                <Route path="/profile/:userId" element={<MyProfilePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </MarketplaceProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
