'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, Save, User, ShieldCheck, Trash2, Lock } from 'lucide-react';
import { isValidCpfCnpj, useAuth } from '@/components/auth-provider';

export default function DadosPessoaisPage() {
  const { user, updateProfile, logout } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [document, setDocument] = useState('');
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // LGPD: Privacidade & Exclusão de Conta
  const [selfDeletionEnabled, setSelfDeletionEnabled] = useState<boolean | null>(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  // Inicializa o formulário com os dados atuais do usuário
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '');
      setLastName(user.lastName || '');
      setPhone(user.phone || '');
      setDocument(user.document || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    fetch('/api/v1/auth/capabilities', { credentials: 'include', cache: 'no-store' })
      .then(async (res) => (res.ok ? ((await res.json()) as { accountSelfDeletionEnabled?: boolean }) : null))
      .then((caps) => {
        if (!active) return;
        setSelfDeletionEnabled(Boolean(caps?.accountSelfDeletionEnabled));
      })
      .catch(() => {
        if (active) setSelfDeletionEnabled(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function formatPhone(value: string) {
    const clean = value.replace(/\D/g, '').slice(0, 11);
    if (clean.length <= 10) {
      return clean
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{4})(\d)/, '$1-$2');
    }
    return clean
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2');
  }

  // Função para aplicar máscara de CPF/CNPJ
  function formatDocument(value: string) {
    const clean = value.replace(/\D/g, '');
    if (clean.length <= 11) {
      // CPF: 000.000.000-00
      return clean
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    // CNPJ: 00.000.000/0000-00
    return clean
      .slice(0, 14)
      .replace(/(\d{2})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1/$2')
      .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);

    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedPhone = phone.trim();
    const trimmedDoc = document.trim();

    if (!trimmedFirst) {
      setErrorMessage('Por favor, informe seu primeiro nome.');
      return;
    }

    if (trimmedDoc && !isValidCpfCnpj(trimmedDoc)) {
      setErrorMessage('CPF ou CNPJ inválido. Confira os dígitos informados.');
      return;
    }

    setSaving(true);
    try {
      const result = await updateProfile({
        firstName: trimmedFirst,
        lastName: trimmedLast,
        fullName: `${trimmedFirst} ${trimmedLast}`.trim(),
        phone: trimmedPhone,
        document: trimmedDoc,
      });

      if (!result.ok) {
        setErrorMessage(result.error || 'Erro ao salvar alterações.');
      } else {
        setSuccessMessage('Dados pessoais atualizados com sucesso! Seu nome foi atualizado em todo o site.');
      }
    } catch {
      setErrorMessage('Erro de conexão ao salvar alterações. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAccountAnonymize(e: React.FormEvent) {
    e.preventDefault();
    setDeleteError(null);
    setDeleteSuccess(null);

    if (selfDeletionEnabled === false) {
      setDeleteError('Exclusão automática indisponível no momento até a aprovação das regras legais de retenção. Solicite pelos canais oficiais.');
      return;
    }
    if (!deletePassword) {
      setDeleteError('Informe sua senha atual para confirmar.');
      return;
    }
    if (deleteConfirmText.trim() !== 'EXCLUIR MINHA CONTA') {
      setDeleteError('Digite exatamente EXCLUIR MINHA CONTA para confirmar.');
      return;
    }

    setDeletingAccount(true);
    try {
      const res = await fetch('/api/v1/account/privacy/anonymize', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          currentPassword: deletePassword,
          confirmationText: deleteConfirmText.trim(),
        }),
      });

      if (res.status === 503) {
        setDeleteError('Exclusão automática temporariamente indisponível (aguardando aprovação das regras legais de retenção).');
        return;
      }

      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { message?: string | string[] } | null;
        const msg = Array.isArray(err?.message) ? err.message.join(' ') : err?.message;
        setDeleteError(msg || `Não foi possível concluir a exclusão (HTTP ${res.status}).`);
        return;
      }

      setDeleteSuccess('Sua conta foi anonimizada conforme a LGPD. Você será desconectado.');
      await logout();
    } catch {
      setDeleteError('Erro de conexão ao solicitar exclusão. Tente novamente.');
    } finally {
      setDeletingAccount(false);
    }
  }

  if (!user) return null;

  const previewFullName = `${firstName.trim()} ${lastName.trim()}`.trim() || 'Seu Nome';
  const previewFirst = firstName.trim() || 'Você';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* CABEÇALHO DA SEÇÃO */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-[#004CB1]">
            <User className="size-6 stroke-[2]" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900">Dados Pessoais</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Altere seu nome de exibição, sobrenome e documentos cadastrais da conta Comercial do Norte.
            </p>
          </div>
        </div>

        {/* PRÉ-VISUALIZAÇÃO EM TEMPO REAL */}
        <div className="mt-5 flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-200/70">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#004CB1] text-base font-black text-white shadow-xs">
              {previewFirst.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <span className="block text-[11px] font-bold text-slate-500">Pré-visualização no site:</span>
              <strong className="block truncate text-sm font-bold text-slate-800">
                Olá, {previewFirst} · ({previewFullName})
              </strong>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center rounded-full bg-blue-100/70 px-2.5 py-1 text-[11px] font-bold text-[#004CB1]">
            Atualização em tempo real
          </span>
        </div>
      </div>

      {/* FEEDBACK DE SUCESSO OU ERRO */}
      {successMessage && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-800 animate-in fade-in duration-200">
          <CheckCircle2 className="size-5 shrink-0 text-emerald-600" />
          <span className="font-semibold">{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-800 animate-in fade-in duration-200">
          <AlertCircle className="size-5 shrink-0 text-rose-600" />
          <span className="font-semibold">{errorMessage}</span>
        </div>
      )}

      {/* FORMULÁRIO DE EDIÇÃO */}
      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {/* PRIMEIRO NOME */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="firstName">
              Primeiro Nome <span className="text-rose-500">*</span>
            </label>
            <input
              id="firstName"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#004CB1] focus:ring-2 focus:ring-[#004CB1]/20 focus:outline-hidden transition"
              maxLength={80}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ex: Victor"
              required
              type="text"
              value={firstName}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Este é o nome que aparece na saudação do topo (&quot;Olá, {previewFirst}&quot;).
            </p>
          </div>

          {/* SOBRENOME */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="lastName">
              Sobrenome / Família
            </label>
            <input
              id="lastName"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#004CB1] focus:ring-2 focus:ring-[#004CB1]/20 focus:outline-hidden transition"
              maxLength={80}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Ex: Williames"
              type="text"
              value={lastName}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Utilizado para emissão de notas fiscais e cotações formais.
            </p>
          </div>

          {/* E-MAIL (SOMENTE LEITURA) */}
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="accountEmail">
              E-mail de acesso (somente leitura)
            </label>
            <input
              id="accountEmail"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600 cursor-not-allowed"
              disabled
              readOnly
              type="email"
              value={user.email}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Por segurança, o e-mail de login não pode ser alterado diretamente por aqui.
            </p>
          </div>

          {/* WHATSAPP / TELEFONE */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="phone">
              WhatsApp / Telefone
            </label>
            <input
              id="phone"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#004CB1] focus:ring-2 focus:ring-[#004CB1]/20 focus:outline-hidden transition"
              maxLength={20}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              placeholder="(91) 98344-0880"
              type="tel"
              value={phone}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Usado para agilizar o atendimento das suas cotações.
            </p>
          </div>

          {/* CPF OU CNPJ */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="document">
              CPF ou CNPJ
            </label>
            <input
              id="document"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 focus:border-[#004CB1] focus:ring-2 focus:ring-[#004CB1]/20 focus:outline-hidden transition"
              maxLength={20}
              onChange={(e) => setDocument(formatDocument(e.target.value))}
              placeholder="000.000.000-00 ou 00.000.000/0000-00"
              type="text"
              value={document}
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Para faturamento corporativo com condições especiais de atacado.
            </p>
          </div>
        </div>

        {/* NOTA DE PRIVACIDADE E SEGURANÇA */}
        <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 border border-slate-100 text-xs text-slate-600">
          <ShieldCheck className="size-5 text-[#004CB1] shrink-0 mt-0.5" />
          <span>
            Seus dados são protegidos conforme a LGPD e utilizados exclusivamente para identificação e cotação de produtos na Comercial do Norte.
          </span>
        </div>

        {/* BOTÃO SALVAR */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#004CB1] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#003882] active:scale-98 transition cursor-pointer disabled:opacity-60"
            disabled={saving}
            type="submit"
          >
            <Save className="size-4" />
            <span>{saving ? 'Salvando alterações…' : 'Salvar alterações'}</span>
          </button>
        </div>
      </form>

      {/* PRIVACIDADE & EXCLUSÃO DE CONTA (LGPD) */}
      <section className="rounded-2xl border border-rose-200/80 bg-white p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <Trash2 className="size-5" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900">Privacidade &amp; Exclusão de Conta</h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Solicite a anonimização dos seus dados cadastrais conforme a LGPD. Histórico fiscal e cotações vinculadas podem seguir prazos legais de retenção.
            </p>
          </div>
        </div>

        {selfDeletionEnabled === false ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            <Lock className="size-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Autoexclusão indisponível no momento até a aprovação oficial das regras legais de retenção. Caso precise exercer seus direitos de titular, entre em contato pelos canais oficiais em <a className="font-bold underline" href="/privacidade">/privacidade</a>.
            </span>
          </div>
        ) : (
          <form onSubmit={handleAccountAnonymize} className="space-y-4">
            {deleteError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800">
                <AlertCircle className="size-4 shrink-0 text-rose-600" />
                <span>{deleteError}</span>
              </div>
            )}
            {deleteSuccess && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
                <span>{deleteSuccess}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="deletePassword">
                  Senha atual
                </label>
                <input
                  id="deletePassword"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-rose-500 focus:outline-hidden"
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Digite sua senha atual"
                  type="password"
                  value={deletePassword}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700" htmlFor="deleteConfirmText">
                  Digite EXCLUIR MINHA CONTA
                </label>
                <input
                  id="deleteConfirmText"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-rose-500 focus:outline-hidden"
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  placeholder="EXCLUIR MINHA CONTA"
                  type="text"
                  value={deleteConfirmText}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-rose-700 transition cursor-pointer disabled:opacity-60"
                disabled={deletingAccount || selfDeletionEnabled === null}
                type="submit"
              >
                <Trash2 className="size-4" />
                <span>{deletingAccount ? 'Processando…' : 'Solicitar exclusão / anonimização'}</span>
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
