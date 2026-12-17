import React, { useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { ArrowLeft, Check, Copy, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { SmartLogo } from './SmartLogo';

interface AdminLoginProps {
  currentUser: User | null;
  checkingAccess: boolean;
  isAuthorized: boolean;
  onExitAdmin: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  currentUser,
  checkingAccess,
  isAuthorized,
  onExitAdmin,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUid, setCopiedUid] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('auth/operation-not-allowed')) {
        setErrorMsg(
          'O login por E-mail/Senha precisa ser ativado no Firebase Console (Authentication → Sign-in method → E-mail/senha). Você também pode entrar com o Google.',
        );
      } else if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
        setErrorMsg('E-mail ou senha incorretos.');
      } else {
        setErrorMsg('Não foi possível autenticar. Verifique suas credenciais.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('auth/popup-closed-by-user')) {
        setErrorMsg('Falha ao entrar com a conta Google. Tente novamente.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      setCopiedUid(true);
      window.setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      setCopiedUid(false);
    }
  };

  return (
    <div className="smart-poly-bg flex min-h-screen flex-col justify-center px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <SmartLogo size="md" />
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#111318] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:border-[#6CF600] hover:text-[#6CF600] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Voltar à loja</span>
          </button>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111318] p-6 sm:p-8">
          {checkingAccess ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-zinc-300">Verificando permissões de acesso...</p>
            </div>
          ) : currentUser && !isAuthorized ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
                <div>
                  <h1 className="font-display text-xl font-bold text-white">
                    Conta Não Autorizada
                  </h1>
                  <p className="mt-1 text-sm text-zinc-400">
                    Sua conta autenticou com sucesso, mas ainda não possui permissão de lojista nesta área administrativa.
                  </p>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-[#090A0C] p-4 space-y-2">
                <p className="text-xs text-zinc-400">
                  E-mail conectado: <span className="font-medium text-white">{currentUser.email || 'Sem e-mail'}</span>
                </p>
                <div>
                  <p className="text-xs text-zinc-400">Seu UID para autorização:</p>
                  <p className="mt-1 break-all font-mono text-xs text-[#6CF600]">{currentUser.uid}</p>
                </div>
              </div>

              {!currentUser.emailVerified && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  Atenção: o e-mail desta conta ainda não está marcado como verificado no Firebase Auth.
                </div>
              )}

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopyUid(currentUser.uid)}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#6CF600] px-4 py-2.5 text-sm font-bold text-[#090A0C] hover:bg-[#7EFF1F] cursor-pointer"
                >
                  {copiedUid ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>UID Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copiar UID</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => signOut(auth)}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#090A0C] px-4 py-2 text-xs font-semibold text-zinc-300 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sair desta conta</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6CF600]">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Área Restrita do Lojista</span>
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold text-white">
                  Gestão da Loja Smart
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Entre com uma conta previamente autorizada para gerenciar catálogo, configurações e acessos.
                </p>
              </div>

              {errorMsg && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3.5 text-xs leading-relaxed text-red-200">
                  {errorMsg}
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleLogin}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-[#090A0C] transition-colors hover:bg-zinc-200 disabled:opacity-60 cursor-pointer"
              >
                <span>Entrar com Google</span>
              </button>

              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-white/10" />
                <span className="mx-3 shrink text-xs text-zinc-500">ou com e-mail e senha</span>
                <div className="flex-grow border-t border-white/10" />
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label htmlFor="admin-email" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                    E-mail autorizado
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="lojista@empresa.com"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#6CF600] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="admin-password" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                    Senha
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#6CF600] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#6CF600] px-4 py-2.5 text-sm font-bold text-[#090A0C] transition-colors hover:bg-[#7EFF1F] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Autenticando...' : 'Entrar no Painel'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
