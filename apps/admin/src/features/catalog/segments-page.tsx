import { FormEvent, useCallback, useEffect, useState } from 'react';

type AdminSegment = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  active?: boolean;
  _count?: { products?: number };
};

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function SegmentsPage({ onNavigate }: { onNavigate?: (path: string) => void }) {
  const [segments, setSegments] = useState<AdminSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/v1/admin/segments', { credentials: 'include' });
      if (!response.ok) {
        setError(
          response.status === 403
            ? 'Você não possui permissão para visualizar segmentos.'
            : `Não foi possível carregar os segmentos (HTTP ${response.status}).`,
        );
        return;
      }
      const payload = (await response.json()) as AdminSegment[] | { items?: AdminSegment[] };
      const list = Array.isArray(payload) ? payload : payload.items ?? [];
      setSegments(list);
    } catch {
      setError('Falha de conexão ao carregar segmentos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startEdit(segment: AdminSegment) {
    setEditingId(segment.id);
    setName(segment.name);
    setSlug(segment.slug);
    setDescription(segment.description ?? '');
    setMessage('');
    setError('');
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanSlug = (slug.trim() || slugify(cleanName)).slice(0, 191);
    if (cleanName.length < 2) {
      setError('Informe um nome de segmento com pelo menos 2 caracteres.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');
    try {
      const url = editingId ? `/api/v1/admin/segments/${encodeURIComponent(editingId)}` : '/api/v1/admin/segments';
      const method = editingId ? 'PATCH' : 'POST';
      const response = await fetch(url, {
        method,
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          slug: cleanSlug,
          description: description.trim() || undefined,
        }),
      });
      if (!response.ok) {
        const err = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
        const msg = Array.isArray(err?.message) ? err.message.join(' ') : err?.message;
        setError(msg || `Não foi possível salvar o segmento (HTTP ${response.status}).`);
        return;
      }
      setMessage(editingId ? 'Segmento atualizado com sucesso.' : 'Segmento criado com sucesso.');
      resetForm();
      await load();
    } catch {
      setError('Falha de conexão ao salvar segmento.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(segment: AdminSegment) {
    if (!window.confirm(`Deseja realmente excluir o segmento "${segment.name}"?`)) return;
    setError('');
    setMessage('');
    try {
      const response = await fetch(`/api/v1/admin/segments/${encodeURIComponent(segment.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) {
        setError(`Não foi possível excluir o segmento (HTTP ${response.status}).`);
        return;
      }
      setMessage(`Segmento "${segment.name}" removido.`);
      if (editingId === segment.id) resetForm();
      await load();
    } catch {
      setError('Falha de conexão ao excluir segmento.');
    }
  }

  return (
    <section className="admin-page">
      <div className="admin-page__heading">
        <div>
          <p className="admin-eyebrow">Catálogo / Segmentos</p>
          <h2>Gestão de Segmentos</h2>
        </div>
        <p>Organize segmentos de atuação (ex.: Lanchonete, Pizzaria, Confeitaria) exibidos na vitrine.</p>
      </div>

      {onNavigate ? (
        <div className="admin-tabbar" role="tablist" aria-label="Subpáginas de catálogo">
          <button type="button" onClick={() => onNavigate('/admin/catalogo/produtos')}>Produtos</button>
          <button type="button" onClick={() => onNavigate('/admin/catalogo/categorias')}>Categorias</button>
          <button type="button" onClick={() => onNavigate('/admin/catalogo/marcas')}>Marcas</button>
          <button type="button" onClick={() => onNavigate('/admin/catalogo/tags')}>Tags</button>
          <button className="is-active" type="button" onClick={() => onNavigate('/admin/catalogo/segmentos')}>Segmentos</button>
        </div>
      ) : null}

      {message ? <p className="admin-success" role="status">{message}</p> : null}
      {error ? <p className="admin-error" role="alert">{error}</p> : null}

      <div className="wp-two-col-layout">
        <form className="admin-card admin-form" onSubmit={handleSubmit}>
          <h3>{editingId ? 'Editar segmento' : 'Adicionar novo segmento'}</h3>
          <label>
            Nome do segmento *
            <input
              maxLength={160}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
              placeholder="Ex.: Confeitaria Artesanal"
              required
              type="text"
              value={name}
            />
          </label>
          <label>
            Slug
            <input
              maxLength={191}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="confeitaria-artesanal"
              type="text"
              value={slug}
            />
          </label>
          <label>
            Descrição
            <textarea
              maxLength={500}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Resumo do segmento para catálogo e SEO"
              rows={3}
              value={description}
            />
          </label>
          <div className="admin-inline-actions">
            <button className="admin-button" disabled={saving} type="submit">
              {saving ? 'Salvando…' : editingId ? 'Salvar alterações' : 'Adicionar segmento'}
            </button>
            {editingId ? (
              <button className="admin-button admin-button--outline" onClick={resetForm} type="button">
                Cancelar
              </button>
            ) : null}
          </div>
        </form>

        <div className="admin-card admin-table-card">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Slug</th>
                  <th>Produtos</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {segments.map((segment) => (
                  <tr key={segment.id}>
                    <td>
                      <strong>{segment.name}</strong>
                      {segment.description ? (
                        <small className="admin-table__subline">{segment.description}</small>
                      ) : null}
                    </td>
                    <td><code>{segment.slug}</code></td>
                    <td>{segment._count?.products ?? 0}</td>
                    <td>
                      <div className="admin-inline-actions">
                        <button className="admin-link-button" onClick={() => startEdit(segment)} type="button">
                          Editar
                        </button>
                        <button className="admin-link-button" onClick={() => void handleDelete(segment)} type="button">
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {loading ? <p className="admin-empty">Carregando segmentos…</p> : null}
            {!loading && !segments.length ? <p className="admin-empty">Nenhum segmento cadastrado ainda.</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
