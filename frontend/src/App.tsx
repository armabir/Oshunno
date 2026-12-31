import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { ThemeProvider } from './context/ThemeContext';
import { DashboardPage } from './pages/DashboardPage';
import { DiscoverTalentPage } from './pages/DiscoverTalentPage';
import { ExploreProjectsPage } from './pages/ExploreProjectsPage';
import { MyApplicationsPage } from './pages/MyApplicationsPage';
import { MyOrganizationsPage } from './pages/MyOrganizationsPage';
import { MyProfilePage } from './pages/MyProfilePage';
import { MyProjectsPage } from './pages/MyProjectsPage';

export default function App() {
  return (
    <ThemeProvider>
      <MarketplaceProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<AppLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/explore" element={<ExploreProjectsPage />} />
              <Route path="/talent" element={<DiscoverTalentPage />} />
              <Route path="/organizations" element={<MyOrganizationsPage />} />
              <Route path="/my-projects" element={<MyProjectsPage />} />
              <Route path="/applications" element={<MyApplicationsPage />} />
              <Route path="/profile" element={<MyProfilePage />} />
              <Route path="/profile/:userId" element={<MyProfilePage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </MarketplaceProvider>
    </ThemeProvider>
  );
}
