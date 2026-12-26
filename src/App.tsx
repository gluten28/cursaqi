import { lazy, Suspense } from 'react';
import { CookieBanner } from './components/CookieBanner';
import { PushPromptModal } from './components/PushPromptModal';
import { Toast } from './components/Toast';
import { AppProvider, useApp } from './context/AppContext';
import { RouterProvider, useRouter } from './lib/router';
import { AuthPage } from './pages/AuthPage';
import { CatalogPage } from './pages/CatalogPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CourseDetailsPage } from './pages/CourseDetailsPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { TermsPage } from './pages/TermsPage';
import { UnauthorizedPage } from './pages/UnauthorizedPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';

const AdminContentPage = lazy(() =>
  import('./pages/AdminContentPage').then((m) => ({ default: m.AdminContentPage }))
);
const AdminPaymentsPage = lazy(() =>
  import('./pages/AdminPaymentsPage').then((m) => ({ default: m.AdminPaymentsPage }))
);
const AdminStudentsPage = lazy(() =>
  import('./pages/AdminStudentsPage').then((m) => ({ default: m.AdminStudentsPage }))
);
const ClassroomPlayerPage = lazy(() =>
  import('./pages/ClassroomPlayerPage').then((m) => ({ default: m.ClassroomPlayerPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-screen bg-page text-ink flex flex-col items-center justify-center gap-4 p-6">
      <div className="w-10 h-10 rounded-full border-3 border-primary/25 border-t-primary animate-spin" />
      <p className="font-body text-body-sm text-ink-secondary">A carregar página...</p>
    </div>
  );
}

function AppRoutes() {
  const { path } = useRouter();
  const { isAuthenticated, user, catalogLoading, authLoading, courses } = useApp();

  const canManage =
    isAuthenticated && (user.role === 'admin' || user.role === 'instructor');

  if ((catalogLoading && courses.length === 0) || (authLoading && path.startsWith('/admin'))) {
    return (
      <div className="min-h-screen bg-page text-ink flex flex-col items-center justify-center gap-4 p-6">
        <div className="w-10 h-10 rounded-full border-3 border-primary/25 border-t-primary animate-spin" />
        <p className="font-body text-body-sm text-ink-secondary">
          {authLoading && path.startsWith('/admin')
            ? 'A verificar permissões de administrador...'
            : 'A carregar cursos da CursaQI...'}
        </p>
      </div>
    );
  }

  if (path === '/' || path === '') {
    return <HomePage />;
  }
  if (path === '/cursos') {
    return <CatalogPage />;
  }
  if (path.startsWith('/cursos/')) {
    const courseId = decodeURIComponent(path.replace('/cursos/', '').split('/')[0]);
    return <CourseDetailsPage courseId={courseId} />;
  }
  if (path === '/validar') {
    return <VerifyCertificatePage />;
  }
  if (path === '/termos') {
    return <TermsPage />;
  }
  if (path === '/privacidade') {
    return <PrivacyPage />;
  }
  if (path === '/entrar' || path === '/login' || path === '/cadastro') {
    return <AuthPage />;
  }
  if (path === '/recuperar-senha') {
    return <ForgotPasswordPage />;
  }
  if (path.startsWith('/checkout/')) {
    if (!isAuthenticated) return <AuthPage />;
    const courseId = decodeURIComponent(path.replace('/checkout/', '').split('/')[0]);
    return <CheckoutPage courseId={courseId} />;
  }
  if (path.startsWith('/confirmacao/')) {
    if (!isAuthenticated) return <AuthPage />;
    const orderId = decodeURIComponent(path.replace('/confirmacao/', '').split('/')[0]);
    return <OrderConfirmationPage orderId={orderId} />;
  }
  if (path === '/painel' || path === '/meus-cursos' || path === '/aluno') {
    return isAuthenticated ? <StudentDashboardPage /> : <AuthPage />;
  }
  if (path === '/certificados' || path === '/aluno/certificados') {
    return isAuthenticated ? <CertificatesPage /> : <AuthPage />;
  }
  if (path === '/favoritos' || path === '/aluno/favoritos') {
    return isAuthenticated ? <FavoritesPage /> : <AuthPage />;
  }
  if (path === '/configuracoes' || path === '/aluno/configuracoes') {
    return isAuthenticated ? <SettingsPage /> : <AuthPage />;
  }
  if (path.startsWith('/aula/')) {
    if (!isAuthenticated) return <AuthPage />;
    const courseId = decodeURIComponent(path.replace('/aula/', '').split('/')[0]);
    return (
      <Suspense fallback={<RouteFallback />}>
        <ClassroomPlayerPage courseId={courseId} />
      </Suspense>
    );
  }
  if (path === '/admin') {
    return canManage ? (
      <Suspense fallback={<RouteFallback />}>
        <AdminContentPage />
      </Suspense>
    ) : (
      <UnauthorizedPage />
    );
  }
  if (path === '/admin/pagamentos') {
    return canManage ? (
      <Suspense fallback={<RouteFallback />}>
        <AdminPaymentsPage />
      </Suspense>
    ) : (
      <UnauthorizedPage />
    );
  }
  if (path === '/admin/alunos') {
    return canManage ? (
      <Suspense fallback={<RouteFallback />}>
        <AdminStudentsPage />
      </Suspense>
    ) : (
      <UnauthorizedPage />
    );
  }

  return <HomePage />;
}

export default function App() {
  return (
    <AppProvider>
      <RouterProvider>
        <AppRoutes />
        <CookieBanner />
        <PushPromptModal />
        <Toast />
      </RouterProvider>
    </AppProvider>
  );
}
