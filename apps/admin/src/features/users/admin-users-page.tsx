import { FormEvent, useCallback, useEffect, useState } from 'react';

type AdminUserRow = {
  id: string;
  publicId?: string;
  email: string;
  status?: string;
  createdAt?: string;
  profile?: { firstName?: string; lastName?: string; phone?: string | null } | null;
  roles?: Array<string | { id?: string; code?: string; name?: string }>;
};

type AvailableRole = { id?: string; name: string; permissions: string[] };
type AdminUsersPayload = AdminUserRow[] | { items?: AdminUserRow[]; availableRoles?: AvailableRole[] };

const ROLE_OPTIONS = [
  { code: 'ADMIN', label: 'Administrador Geral', perms: 'settings.manage, users.manage, catalog.manage, crm.manage' },
  { code: 'MANAGER', label: 'Gerente Comercial', perms: 'catalog.manage, quotes.manage, crm.manage' },
  { code: 'COMMERCIAL', label: 'Atendimento / CRM', perms: 'quotes.manage, crm.manage' },
  { code: 'EDITOR', label: 'Editor de Conteúdo', perms: 'content.manage, catalog.read' },
];

function formatRoles(roles?: AdminUserRow['roles']): string[] {
  if (!roles || !roles.length) return ['ADMIN'];
  return roles.map((r) => (typeof r === 'string' ? r : r.code || r.name || 'ADMIN'));
}

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [availableRoles, setAvailableRoles] = useState(ROLE_OPTIONS.map((role) => ({ name: role.code, permissions: role.perms.split(', ') })));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [password, setPassword] = useState('');
  const [roleCode, setRoleCode] = useState('COMMERCIAL');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/v1/admin/users', { credentials: 'include' });
      if (!response.ok) {
        setError(
          response.status === 403
            ? 'Acesso negado: você não tem permissão para gerenciar usuários administrativos.'
            : `Não foi possível carregar os usuários (HTTP ${response.status}).`,
        );
        return;
      }
      const payload = (await response.json()) as AdminUsersPayload;
      setUsers(Array.isArray(payload) ? payload : payload.items ?? []);
      if (!Array.isArray(payload) && payload.availableRoles?.length) {
        setAvailableRoles(payload.availableRoles);
        setRoleCode((current) => payload.availableRoles!.some((role) => role.name === current)
          ? current
          : payload.availableRoles![0].name);
      }
    } catch {
      setError('Falha de conexão ao carregar usuários administrativos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!email.trim() || !firstName.trim() || password.length < 8) {
      setError('Preencha e-mail, nome e senha com no mínimo 8 caracteres.');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/v1/admin/users', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          firstName: firstName.trim(),
          lastName: lastName.trim() || 'Equipe',
          password,
          roles: [roleCode],
        }),
      });
      if (!response.ok) {
        const err = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
        const msg = Array.isArray(err?.message) ? err.message.join(' ') : err?.message;
        setError(msg || `Não foi possível criar o usuário (HTTP ${response.status}).`);
        return;
      }
      setMessage('Usuário administrativo criado com sucesso.');
      setEmail('');
      setFirstName('');
      setLastName('');
      setPassword('');
      await load();
    } catch {
      setError('Falha de conexão ao criar usuário.');
    } finally {
      setSaving(false);
    }
  }

  async function handleRoleChange(user: AdminUserRow, nextRole: string) {
    setError('');
    setMessage('');
    try {
      const response = await fetch(`/api/v1/admin/users/${encodeURIComponent(user.id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roles: [nextRole] }),
      });
      if (!response.ok) {
        setError(`Não foi possível atualizar o perfil de ${user.email} (HTTP ${response.status}).`);
        return;
      }
      setMessage(`Permissão de ${user.email} atualizada para ${nextRole}.`);
      await load();
    } catch {
      setError('Falha de conexão ao atualizar permissão.');
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="admin-eyebrow">Segurança &amp; Governança</p>
          <h2>Gestão de Usuários Administradores</h2>
        </div>
        <p>Gerencie operadores do painel, perfis de acesso e permissões por área.</p>
      </div>

      {message ? <p className="admin-success" role="status">{message}</p> : null}
      {error ? <p className="admin-error" role="alert">{error}</p> : null}

      <div className="wp-two-col-layout">
        <form className="admin-card admin-form" onSubmit={handleCreate}>
          <h3>Novo usuário administrativo</h3>
          <label>
            E-mail *
            <input
              maxLength={191}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operador@comercialdonorte.com.br"
              required
              type="email"
              value={email}
            />
          </label>
          <label>
            Primeiro nome *
            <input
              maxLength={100}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Nome"
              required
              type="text"
              value={firstName}
            />
          </label>
          <label>
            Sobrenome
            <input
              maxLength={100}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Sobrenome"
              type="text"
              value={lastName}
            />
          </label>
          <label>
            Senha inicial (mínimo 8 caracteres) *
            <input
              maxLength={255}
              minLength={8}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              type="password"
              value={password}
            />
          </label>
          <label>
            Perfil / Permissão
            <select onChange={(e) => setRoleCode(e.target.value)} value={roleCode}>
              {availableRoles.map((role) => (
                <option key={role.name} value={role.name}>
                  {ROLE_OPTIONS.find((known) => known.code === role.name)?.label ?? role.name} ({role.name})
                </option>
              ))}
            </select>
          </label>
          <p className="admin-help">
            Permissões incluídas: {availableRoles.find((role) => role.name === roleCode)?.permissions.join(', ') ?? 'não informadas'}
          </p>
          <button className="admin-button" disabled={saving} type="submit">
            {saving ? 'Criando…' : 'Cadastrar operador'}
          </button>
        </form>

        <div className="admin-card admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Operador</th>
                  <th>E-mail</th>
                  <th>Perfil</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const currentRole = formatRoles(u.roles)[0] ?? 'ADMIN';
                  const fullName = u.profile
                    ? `${u.profile.firstName ?? ''} ${u.profile.lastName ?? ''}`.trim()
                    : '';
                  return (
                    <tr key={u.id}>
                      <td>
                        <strong>{fullName || 'Operador'}</strong>
                        {u.createdAt ? (
                          <small className="admin-table__subline">
                            Desde {new Date(u.createdAt).toLocaleDateString('pt-BR')}
                          </small>
                        ) : null}
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <select
                          aria-label={`Perfil de ${u.email}`}
                          className="admin-inline-select"
                          onChange={(e) => void handleRoleChange(u, e.target.value)}
                          value={currentRole}
                        >
                          {availableRoles.map((role) => (
                            <option key={role.name} value={role.name}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>{u.status ?? 'ACTIVE'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {loading ? <p className="admin-empty">Carregando usuários…</p> : null}
            {!loading && !users.length && !error ? (
              <p className="admin-empty">Nenhum usuário administrativo encontrado.</p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
