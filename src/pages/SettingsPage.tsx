import { Bell, Cookie, Download, Receipt, Smartphone } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { SafeImage } from '../components/SafeImage';
import { StudentLayout } from '../components/StudentLayout';
import { formatMT, useApp } from '../context/AppContext';
import {
  getNotificationPermission,
  isPwaInstalled,
  promptPwaInstall,
  requestAndSubscribePush,
  showNativeNotification,
  subscribeInstallPrompt,
} from '../lib/pwa';
import { Link } from '../lib/router';
import { supabase } from '../lib/supabase';

export function SettingsPage() {
  const {
    user,
    orders,
    updateProfile,
    uploadAvatar,
    setCookieModalOpen,
    notify,
  } = useApp();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [location, setLocation] = useState(user.location || 'Matola');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pushPermission, setPushPermission] = useState<NotificationPermission | 'unsupported'>(
    getNotificationPermission
  );
  const [pushBusy, setPushBusy] = useState(false);
  const [installAvailable, setInstallAvailable] = useState(false);
  const [installed, setInstalled] = useState(isPwaInstalled);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = subscribeInstallPrompt(setInstallAvailable);
    const onInstalled = () => setInstalled(true);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      unsubscribe();
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const myOrders = orders.filter(
    (o) =>
      o.studentEmail.toLowerCase() === user.email.toLowerCase() ||
      o.studentName.toLowerCase() === user.name.toLowerCase()
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      email: email.trim() || user.email,
      location: location.trim() || user.location,
    });
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      notify('A nova senha deve ter pelo menos 8 caracteres.', 'error');
      return;
    }
    if (!supabase) {
      notify('Serviço de autenticação indisponível.', 'error');
      return;
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      notify(error.message || 'Não foi possível atualizar a senha.', 'error');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    notify('Senha atualizada com sucesso.');
  };

  const handleEnablePush = async () => {
    setPushBusy(true);
    const result = await requestAndSubscribePush(user.email);
    setPushPermission(result.permission);
    setPushBusy(false);
    if (result.permission === 'granted') {
      notify(
        result.subscribed
          ? 'Notificações push ativadas e registadas.'
          : 'Notificações do navegador ativadas.'
      );
      await showNativeNotification(
        'CursaQI',
        'Notificações ativadas com sucesso neste dispositivo.',
        '/painel'
      );
    } else if (result.error) {
      notify(result.error, 'error');
    }
  };

  const handleTestPush = async () => {
    const sent = await showNativeNotification(
      'Teste CursaQI',
      'As notificações push estão a funcionar corretamente neste dispositivo.',
      '/configuracoes'
    );
    if (sent) {
      notify('Notificação de teste enviada.');
    } else {
      notify('Ative primeiro a permissão de notificações no navegador.', 'error');
    }
  };

  const handleInstallPwa = async () => {
    const outcome = await promptPwaInstall();
    if (outcome === 'accepted') {
      setInstalled(true);
      notify('CursaQI instalada com sucesso!');
    } else if (outcome === 'unavailable') {
      notify('No menu do navegador, escolha "Adicionar ao ecrã principal" / "Instalar app".', 'info');
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      notify('A imagem deve ter no máximo 2 MB.', 'error');
      return;
    }
    await uploadAvatar(file);
  };

  return (
    <StudentLayout title="Conta">
      <div className="max-w-4xl w-full flex flex-col gap-6">
        {/* Perfil */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5"
        >
          <h2 className="font-headline text-title-lg text-light-on-surface">Dados Pessoais</h2>
          <div className="flex items-center gap-4">
            <SafeImage
              src={user.avatarUrl}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover shrink-0 border border-light-outline-variant"
            />
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleAvatarChange}
                className="sr-only"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3.5 py-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:bg-light-surface-container-low"
              >
                Alterar foto
              </button>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                JPG ou PNG até 2 MB.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="font-body text-label-lg text-light-on-surface">
                Nome completo (para certificados)
              </span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-light-on-surface">E-mail</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-light-on-surface">Cidade / Província</span>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Ex.: Matola"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-accent text-on-accent px-5 py-2 rounded-md font-body text-label-lg shadow-sm hover:opacity-90"
            >
              Guardar dados
            </button>
          </div>
        </form>

        {/* Histórico de Pagamentos */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
          <div className="p-6 border-b border-light-outline-variant flex items-center gap-2.5">
            <Receipt className="w-5 h-5 text-light-primary shrink-0" />
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Histórico de Pagamentos
            </h2>
          </div>

          {myOrders.length === 0 ? (
            <p className="p-6 text-sm text-light-on-surface-variant">
              Ainda não efetuou compras na CursaQI.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-light-surface border-b border-light-outline-variant text-xs font-semibold text-light-on-surface-variant">
                    <th className="py-3 px-6">Pedido</th>
                    <th className="py-3 px-4">Curso</th>
                    <th className="py-3 px-4">Valor</th>
                    <th className="py-3 px-4">Estado</th>
                    <th className="py-3 px-6 text-right">Recibo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant text-sm">
                  {myOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-light-surface">
                      <td className="py-3.5 px-6 font-mono text-xs text-light-on-surface whitespace-nowrap">
                        {order.id}
                      </td>
                      <td className="py-3.5 px-4 text-light-on-surface-variant">
                        {order.courseTitle}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold tabular-nums whitespace-nowrap">
                        {formatMT(order.amount)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-sm text-xs font-semibold ${
                            order.status === 'Aprovado'
                              ? 'bg-accent-subtle text-on-accent-subtle'
                              : order.status === 'Recusado'
                                ? 'bg-light-error-container text-light-on-error-container'
                                : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <Link
                          to={`/confirmacao/${order.id}`}
                          className="text-xs font-semibold text-light-primary hover:underline"
                        >
                          Ver recibo
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Segurança */}
        <form
          onSubmit={handleUpdatePassword}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-4"
        >
          <h2 className="font-headline text-title-lg text-light-on-surface">Segurança</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-light-on-surface">Senha atual</span>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="font-body text-label-lg text-light-on-surface">Nova senha</span>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus-visible:ring-2 focus-visible:ring-light-primary focus:outline-none"
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-light-primary text-light-on-primary px-5 py-2 rounded-md font-body text-label-lg shadow-sm hover:opacity-90"
            >
              Atualizar senha
            </button>
          </div>
        </form>

        {/* Notificações Push e PWA */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Notificações Push
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  Estado:{' '}
                  <strong className="text-light-on-surface">
                    {pushPermission === 'granted'
                      ? 'Ativas neste dispositivo'
                      : pushPermission === 'denied'
                        ? 'Bloqueadas nas definições do navegador'
                        : pushPermission === 'unsupported'
                          ? 'Não suportadas neste navegador'
                          : 'Por ativar'}
                  </strong>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {pushPermission === 'granted' ? (
                <button
                  type="button"
                  onClick={handleTestPush}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low text-sm font-semibold text-light-on-surface whitespace-nowrap"
                >
                  <Bell className="w-4 h-4 text-light-primary" />
                  <span>Testar notificação</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={pushBusy || pushPermission === 'unsupported' || pushPermission === 'denied'}
                  onClick={handleEnablePush}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-light-primary text-light-on-primary hover:opacity-90 disabled:opacity-50 text-sm font-semibold whitespace-nowrap"
                >
                  <Bell className="w-4 h-4" />
                  <span>{pushBusy ? 'A ativar...' : 'Ativar notificações'}</span>
                </button>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-md bg-light-secondary-container text-light-secondary flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Aplicação (PWA)
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                  {installed
                    ? 'A CursaQI já está instalada neste dispositivo.'
                    : installAvailable
                      ? 'Instale a CursaQI no ecrã principal para acesso rápido.'
                      : 'Disponível via menu do navegador ("Instalar app" / "Adicionar ao ecrã principal").'}
                </p>
              </div>
            </div>
            {!installed && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-accent text-on-accent hover:opacity-90 text-sm font-semibold whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Instalar CursaQI</span>
              </button>
            )}
          </div>
        </section>

        {/* Privacidade e Cookies */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-md text-light-on-surface">
              Privacidade e Cookies
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Ajuste as suas preferências de cookies ou consulte os nossos documentos legais.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCookieModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low text-sm font-semibold text-light-on-surface whitespace-nowrap shrink-0"
          >
            <Cookie className="w-4 h-4 text-light-primary" />
            <span>Gerir Cookies</span>
          </button>
        </section>
      </div>
    </StudentLayout>
  );
}
