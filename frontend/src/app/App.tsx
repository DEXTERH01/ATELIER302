import { Link, Route, Routes } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { ProtectedRoute } from './router/ProtectedRoute';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { VerifyEmailPage } from '../features/auth/pages/VerifyEmailPage';
import { AppShell } from '../components/layout/AppShell';
import { HelpChatbot } from '../components/help/HelpChatbot';
import { AboutPage, ContactPage, HomePage, PublicLayout, ServicesPage } from '../features/publico/pages/PublicPages';
const DashboardPage = lazy(() =>
  import('../features/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const ProjectsPage = lazy(() =>
  import('../features/proyectos/pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const ProjectDetailPage = lazy(() =>
  import('../features/proyectos/pages/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage })),
);
const ClientsPage = lazy(() =>
  import('../features/clientes/pages/ClientsPage').then((m) => ({ default: m.ClientsPage })),
);
const EmployeesPage = lazy(() =>
  import('../features/empleados/pages/EmployeesPage').then((m) => ({ default: m.EmployeesPage })),
);
const UsersPage = lazy(() =>
  import('../features/usuarios/pages/UsersPage').then((m) => ({ default: m.UsersPage })),
);
const PaymentsPage = lazy(() =>
  import('../features/pagos/pages/PaymentsPage').then((m) => ({ default: m.PaymentsPage })),
);
const SpecialtiesPage = lazy(() =>
  import('../features/especialidades/pages/SpecialtiesPage').then((m) => ({ default: m.SpecialtiesPage })),
);
const ReportsPage = lazy(() =>
  import('../features/reportes/pages/ReportsPage').then((m) => ({ default: m.ReportsPage })),
);
const AuditPage = lazy(() =>
  import('../features/auditoria/pages/AuditPage').then((m) => ({ default: m.AuditPage })),
);
const NotificationsPage = lazy(() =>
  import('../features/notificaciones/pages/NotificationsPage').then((m) => ({ default: m.NotificationsPage })),
);
const ProfilePage = lazy(() =>
  import('../features/perfil/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const ManualPage = lazy(() =>
  import('../features/manual/pages/ManualPage').then((m) => ({ default: m.ManualPage })),
);
export function App() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center">Cargando módulo…</div>}>
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="servicios" element={<ServicesPage />} />
          <Route path="nosotros" element={<AboutPage />} />
          <Route path="contacto" element={<ContactPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegisterPage />} />
        <Route path="/verificar-correo" element={<VerifyEmailPage />} />
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/proyectos" element={<ProjectsPage />} />
          <Route path="/proyectos/:id" element={<ProjectDetailPage />} />
          <Route path="/notificaciones" element={<NotificationsPage />} />
          <Route path="/perfil" element={<ProfilePage />} />
          <Route path="/manual" element={<ManualPage />} />
          <Route
            path="/pagos"
            element={
              <ProtectedRoute roles={['ADMINISTRADOR']}>
                <PaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/especialidades"
            element={
              <ProtectedRoute roles={['ADMINISTRADOR']}>
                <SpecialtiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/clientes"
            element={
              <ProtectedRoute roles={['ADMINISTRADOR', 'ENCARGADO']}>
                <ClientsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/empleados"
            element={
              <ProtectedRoute roles={['ADMINISTRADOR']}>
                <EmployeesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/usuarios"
            element={
              <ProtectedRoute roles={['ADMINISTRADOR']}>
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reportes"
            element={
              <ProtectedRoute roles={['ADMINISTRADOR', 'ENCARGADO']}>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/auditoria"
            element={
              <ProtectedRoute roles={['ADMINISTRADOR']}>
                <AuditPage />
              </ProtectedRoute>
            }
          />
        </Route>
        <Route
          path="*"
          element={
            <main className="p-8">
              <h1>Página no encontrada</h1>
              <Link to="/">Volver al inicio</Link>
            </main>
          }
        />
      </Routes>
      <HelpChatbot />
    </Suspense>
  );
}
