import { Navigate, Route, Routes } from 'react-router-dom';
import { ArchitecturePage } from '../features/architecture/architecture-page';
import { LoginPage } from '../features/auth/login-page';
import { ProtectedRoute } from '../features/auth/protected-route';
import { JourneyPage } from '../features/journey/journey-page';
import { AuthProvider } from '../shared/context/auth-context';
import { JourneyTraceProvider } from '../shared/context/journey-trace-context';
import { AppShell } from '../shared/layout/app-shell';

export function App() {
  return (
    <AuthProvider>
      <JourneyTraceProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/jornada" element={<JourneyPage />} />
              <Route path="/arquitetura" element={<ArchitecturePage />} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/jornada" replace />} />
          <Route path="*" element={<Navigate to="/jornada" replace />} />
        </Routes>
      </JourneyTraceProvider>
    </AuthProvider>
  );
}

export default App;
