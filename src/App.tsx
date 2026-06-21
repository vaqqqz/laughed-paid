import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SubmitPage } from './pages/SubmitPage';
import { ModeratorPage } from './pages/ModeratorPage';
import { StreamerPage } from './pages/StreamerPage';
import { WinnersPage } from './pages/WinnersPage';
import { SettingsPage } from './pages/SettingsPage';
import { ErrorBoundary } from './components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/submit" element={<SubmitPage />} />
              <Route
                path="/moderator"
                element={
                  <ProtectedRoute allowedRoles={['moderator']}>
                    <ModeratorPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/streamer"
                element={
                  <ProtectedRoute allowedRoles={['streamer']}>
                    <StreamerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/winners"
                element={
                  <ProtectedRoute allowedRoles={['streamer']}>
                    <WinnersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute allowedRoles={['streamer']}>
                    <SettingsPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </BrowserRouter>
          <Toaster
            position="top-center"
            toastOptions={{
              style: {
                background: '#1A1A1A',
                color: '#fff',
                border: '1px solid #333',
              },
            }}
          />
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
