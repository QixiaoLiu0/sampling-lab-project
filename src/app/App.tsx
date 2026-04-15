import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { UserProvider, useUser } from './contexts/UserContext';
import { TestResultsProvider } from './contexts/TestResultsContext';
import { TestTypesProvider } from './contexts/TestTypesContext';
import { COCProvider } from './contexts/COCContext';
import { SampleProvider } from './contexts/SampleContext';
import LoginSelectionPage from './pages/LoginSelectionPage';
import LoginPage from './pages/LoginPage';
import COCListPage from './pages/COCListPage';
import COCDetailPage from './pages/COCDetailPage';
import SampleDetailPage from './pages/SampleDetailPage';
import TestResultDetailPage from './pages/TestResultDetailPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useUser();
  return isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LoginSelectionPage />} />
      <Route path="/login/:role" element={<LoginPage />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <COCListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <COCListPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/coc/:cocNumber"
        element={
          <ProtectedRoute>
            <COCDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/coc/:cocNumber/sample/:sampleId"
        element={
          <ProtectedRoute>
            <SampleDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/coc/:cocNumber/sample/:sampleId/test/:testId"
        element={
          <ProtectedRoute>
            <TestResultDetailPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <UserProvider>
      <TestResultsProvider>
        <TestTypesProvider>
          <COCProvider>
            <SampleProvider>
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </SampleProvider>
          </COCProvider>
        </TestTypesProvider>
      </TestResultsProvider>
    </UserProvider>
  );
}