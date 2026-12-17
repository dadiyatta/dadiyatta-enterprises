import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  Pencil,
  X,
  Check,
  Users,
  Shield,
  UserCheck,
  UserX,
  RefreshCw,
} from 'lucide-react'
import { api } from '../lib/api.js'
import {
  PERMISSIONS,
  DEFAULT_SALES_REP_PERMISSIONS,
} from '../lib/permissions.js'
import { cn } from '../lib/utils.js'

function Modal({ title, onClose, children, footer }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />
      <div
        className="relative w-full sm:max-w-lg bg-[rgb(var(--card))] rounded-t-3xl sm:rounded-3xl shadow-soft-lg flex flex-col overflow-hidden"
        style={{
          maxHeight: 'min(92dvh, 92vh)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
        role="dialog"
        aria-modal="true"
      >
        <div className="shrink-0 sticky top-0 z-10 bg-[rgb(var(--card))] border-b border-[rgb(var(--border))] px-5 py-4 flex items-center justify-between rounded-t-3xl">
          <h2 className="font-heading font-bold text-lg">{title}</h2>
          <button type="button" onClick={onClose} className="p-2 rounded-full hover:bg-[rgb(var(--muted))]" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-5 py-4"
          style={{ WebkitOverflowScrolling: 'touch' }}
        >
          {children}
        </div>
        {footer ? (
          <div className="shrink-0 sticky bottom-0 z-10 border-t border-[rgb(var(--border))] bg-[rgb(var(--card))] px-5 pt-3 pb-4 sm:pb-5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  )
}

const emptyForm = () => ({
  fullName: '',
  email: '',
  phone: '',
  password: '',
  permissions: [...DEFAULT_SALES_REP_PERMISSIONS],
  isActive: true,
})

export default function AdminTeamPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(emptyForm())

  const showMessage = (text) => {
    setMessage(text)
    setTimeout(() => setMessage(''), 3000)
  }

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await api.listUsers()
      const list = (data.users || []).filter((u) => u.role !== 'customer')
      setUsers(list)
    } catch (err) {
      setError(err.message || 'Failed to load team. Super Admin only.')
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const openCreate = () => {
    setForm(emptyForm())
    setModal({ mode: 'create' })
    setError('')
  }

  const openEdit = (user) => {
    setForm({
      fullName: user.fullName || '',
      email: user.email || '',
      phone: user.phone || '',
      password: '',
      permissions: Array.isArray(user.permissions) ? [...user.permissions] : [],
      isActive: user.isActive !== false,
    })
    setModal({ mode: 'edit', user })
    setError('')
  }

  const togglePermission = (key) => {
    setForm((prev) => {
      const has = prev.permissions.includes(key)
      return {
        ...prev,
        permissions: has
          ? prev.permissions.filter((p) => p !== key)
          : [...prev.permissions, key],
      }
    })
  }

  const selectAllPermissions = () => {
    setForm((prev) => ({
      ...prev,
      permissions: PERMISSIONS.map((p) => p.key),
    }))
  }

  const clearPermissions = () => {
    setForm((prev) => ({ ...prev, permissions: [] }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.fullName.trim() || !form.email.trim()) {
      setError('Name and email are required')
      return
    }
    if (modal.mode === 'create' && (!form.password || form.password.length < 6)) {
      setError('Password must be at least 6 characters')
      return
    }

    try {
      if (modal.mode === 'create') {
        await api.createSalesRep({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          password: form.password,
          permissions: form.permissions,
        })
        showMessage('Sales rep created')
      } else {
        const payload = {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          permissions: form.permissions,
          isActive: form.isActive,
        }
        await api.updateUser(modal.user.id || modal.user._id, payload)
        showMessage('Team member updated')
      }
      setModal(null)
      await load()
    } catch (err) {
      setError(err.message || 'Save failed')
    }
  }

  const toggleActive = async (user) => {
    try {
      await api.updateUser(user.id || user._id, { isActive: !user.isActive })
      showMessage(user.isActive ? 'Account deactivated' : 'Account activated')
      await load()
    } catch (err) {
      setError(err.message || 'Update failed')
    }
  }

  const salesReps = users.filter((u) => u.role === 'sales_rep')
  const admins = users.filter((u) => u.role === 'super_admin')

  return (
    <div className="container mx-auto px-4 py-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/more"
          className="inline-flex items-center gap-1.5 text-sm text-[rgb(var(--muted-foreground))] hover:text-primary mb-5"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-heading text-2xl md:text-3xl font-bold">Team & Permissions</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              Create sales reps and control which admin pages they can use
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={load}
              className="p-2.5 rounded-xl border border-[rgb(var(--border))] hover:bg-[rgb(var(--muted))]"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={openCreate}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-semibold"
            >
              <Plus className="w-4 h-4" />
              Add Sales Rep
            </button>
          </div>
        </div>

        {message && (
          <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-primary/10 text-primary text-sm font-medium">
            <Check className="w-4 h-4" />
            {message}
          </div>
        )}
        {error && !modal && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-950/30 text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Super admins summary */}
        <div className="mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))] mb-2">
            Super Admins
          </h2>
          <div className="space-y-2">
            {admins.map((u) => (
              <div
                key={u.id || u._id}
                className="flex items-center gap-3 p-4 rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))]"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{u.fullName}</p>
                  <p className="text-xs text-[rgb(var(--muted-foreground))] truncate">{u.email}</p>
                </div>
                <span className="text-[10px] font-bold uppercase text-primary bg-primary/10 px-2 py-1 rounded-full">
                  Full access
                </span>
              </div>
            ))}
            {admins.length === 0 && (
              <p className="text-sm text-[rgb(var(--muted-foreground))]">No super admins loaded</p>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[rgb(var(--muted-foreground))] mb-2">
            Sales Reps ({salesReps.length})
          </h2>
          {loading ? (
            <p className="text-sm text-[rgb(var(--muted-foreground))]">Loading...</p>
          ) : salesReps.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[rgb(var(--border))] p-10 text-center text-[rgb(var(--muted-foreground))]">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium mb-1">No sales reps yet</p>
              <p className="text-sm mb-4">Add a team member and assign page permissions</p>
              <button
                onClick={openCreate}
                className="inline-flex px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold"
              >
                Add Sales Rep
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {salesReps.map((u) => (
                <div
                  key={u.id || u._id}
                  className="rounded-2xl bg-[rgb(var(--card))] border border-[rgb(var(--border))] p-4"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                        u.isActive !== false
                          ? 'bg-primary/10 text-primary'
                          : 'bg-[rgb(var(--muted))] text-[rgb(var(--muted-foreground))]'
                      )}
                    >
                      {u.isActive !== false ? (
                        <UserCheck className="w-5 h-5" />
                      ) : (
                        <UserX className="w-5 h-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-sm">{u.fullName}</p>
                        {u.isActive === false && (
                          <span className="text-[10px] font-bold uppercase text-red-600 bg-red-50 dark:bg-red-950/30 px-2 py-0.5 rounded-full">
                            Inactive
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[rgb(var(--muted-foreground))]">{u.email}</p>
                      {u.phone && (
                        <p className="text-xs text-[rgb(var(--muted-foreground))]">{u.phone}</p>
                      )}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {(u.permissions || []).length === 0 ? (
                          <span className="text-[10px] text-[rgb(var(--muted-foreground))]">
                            No permissions assigned
                          </span>
                        ) : (
                          (u.permissions || []).map((p) => {
                            const meta = PERMISSIONS.find((x) => x.key === p)
                            return (
                              <span
                                key={p}
                                className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[rgb(var(--muted))]"
                              >
                                {meta?.label || p}
                              </span>
                            )
                          })
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-[rgb(var(--border))]">
                    <button
                      onClick={() => openEdit(u)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[rgb(var(--muted))]"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit permissions
                    </button>
                    <button
                      onClick={() => toggleActive(u)}
                      className={cn(
                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium',
                        u.isActive !== false
                          ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30'
                          : 'text-primary hover:bg-primary/10'
                      )}
                    >
                      {u.isActive !== false ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modal && (
        <Modal
          title={modal.mode === 'create' ? 'Add Sales Rep' : 'Edit Sales Rep'}
          onClose={() => setModal(null)}
          footer={
            <button
              type="submit"
              form="sales-rep-form"
              className="w-full min-h-[48px] py-3.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-semibold text-sm"
            >
              {modal.mode === 'create' ? 'Create Sales Rep' : 'Save Changes'}
            </button>
          }
        >
          <form id="sales-rep-form" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Full name *</label>
              <input
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                disabled={modal.mode === 'edit'}
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            {modal.mode === 'create' && (
              <div>
                <label className="block text-sm font-medium mb-1.5">Password *</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                  minLength={6}
                  className="w-full px-4 py-3 rounded-xl bg-[rgb(var(--background))] border border-[rgb(var(--border))] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  required
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Page permissions</label>
                <div className="flex gap-2 text-[11px]">
                  <button type="button" onClick={selectAllPermissions} className="text-primary font-medium">
                    Select all
                  </button>
                  <button type="button" onClick={clearPermissions} className="text-[rgb(var(--muted-foreground))]">
                    Clear
                  </button>
                </div>
              </div>
              <div className="space-y-1 rounded-xl border border-[rgb(var(--border))] p-2">
                {PERMISSIONS.map((perm) => {
                  const on = form.permissions.includes(perm.key)
                  return (
                    <button
                      key={perm.key}
                      type="button"
                      onClick={() => togglePermission(perm.key)}
                      className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-[rgb(var(--muted))]/60 text-left"
                    >
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-medium">{perm.label}</span>
                        <span className="block text-[11px] text-[rgb(var(--muted-foreground))]">
                          {perm.description}
                        </span>
                      </span>
                      <span
                        className={
                          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ' +
                          (on ? 'bg-primary' : 'bg-[rgb(var(--muted))] border border-[rgb(var(--border))]')
                        }
                        aria-hidden="true"
                      >
                        <span
                          className={
                            'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' +
                            (on ? 'translate-x-5' : 'translate-x-0.5')
                          }
                        />
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="text-[11px] text-[rgb(var(--muted-foreground))] mt-2">
                Settings and Team remain Super Admin only. Catalog and Promos can be granted below.
              </p>
            </div>

            {modal.mode === 'edit' && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-lg border border-[rgb(var(--border))]"
              >
                <span className="text-sm font-medium">Account active</span>
                <span
                  className={
                    'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ' +
                    (form.isActive ? 'bg-primary' : 'bg-[rgb(var(--muted))] border border-[rgb(var(--border))]')
                  }
                >
                  <span
                    className={
                      'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ' +
                      (form.isActive ? 'translate-x-5' : 'translate-x-0.5')
                    }
                  />
                </span>
              </button>
            )}

            {error && (
              <p className="text-sm text-red-500 bg-red-50 dark:bg-red-950/30 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}
          </form>
        </Modal>
      )}
    </div>
  )
}
