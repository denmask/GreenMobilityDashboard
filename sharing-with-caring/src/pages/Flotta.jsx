import { useState } from 'react'
import initialVehicles from '../data/vehicles.json'

const STATI    = ['tutti', 'disponibile', 'in uso', 'manutenzione']
const TIPI     = ['Auto Elettrica', 'Furgone Elettrico', 'Scooter Elettrico']
const emptyForm = { targa: '', tipo: TIPI[0], modello: '', stato: 'disponibile', batteria: 80 }

function batteryColor(v) {
  if (v >= 60) return 'var(--green)'
  if (v >= 25) return 'var(--amber)'
  return 'var(--red)'
}

function statoBadge(s) {
  if (s === 'disponibile') return 'badge badge-green'
  if (s === 'in uso')      return 'badge badge-blue'
  return 'badge badge-amber'
}

export default function Flotta() {
  const [vehicles, setVehicles]     = useState(initialVehicles)
  const [search, setSearch]         = useState('')
  const [filterStato, setFilter]    = useState('tutti')
  const [modal, setModal]           = useState(null)
  const [form, setForm]             = useState(emptyForm)
  const [errors, setErrors]         = useState({})
  const [editId, setEditId]         = useState(null)
  const [deleteId, setDeleteId]     = useState(null)

  const visible = vehicles.filter(v =>
    (v.targa.toLowerCase().includes(search.toLowerCase()) || v.modello.toLowerCase().includes(search.toLowerCase())) &&
    (filterStato === 'tutti' || v.stato === filterStato)
  )

  function validate() {
    const e = {}
    if (!form.targa.trim())  e.targa   = 'Targa obbligatoria'
    if (!form.modello.trim()) e.modello = 'Modello obbligatorio'
    if (form.batteria < 0 || form.batteria > 100) e.batteria = 'Valore 0–100'
    return e
  }

  function openAdd() {
    setForm(emptyForm); setEditId(null); setErrors({}); setModal('form')
  }

  function openEdit(v) {
    setForm({ targa: v.targa, tipo: v.tipo, modello: v.modello, stato: v.stato, batteria: v.batteria })
    setEditId(v.id); setErrors({}); setModal('form')
  }

  function saveForm() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    if (editId) {
      setVehicles(prev => prev.map(v => v.id === editId ? { ...v, ...form, batteria: Number(form.batteria) } : v))
    } else {
      const newId = Math.max(...vehicles.map(v => v.id)) + 1
      setVehicles(prev => [...prev, { ...form, id: newId, batteria: Number(form.batteria) }])
    }
    setModal(null)
  }

  function confirmDelete() {
    setVehicles(prev => prev.filter(v => v.id !== deleteId))
    setModal(null)
  }

  return (
    <div>
      <div className="page-header">
        <h1>Gestione Flotta</h1>
        <p>Veicoli elettrici comunali — CRUD completo</p>
      </div>

      <div className="filter-bar">
        <input placeholder="Cerca targa o modello..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
        <select value={filterStato} onChange={e => setFilter(e.target.value)}>
          {STATI.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
        <button className="btn btn-primary" onClick={openAdd}>+ Aggiungi veicolo</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Targa</th><th>Tipo</th><th>Modello</th><th>Batteria</th><th>Stato</th><th>Azioni</th></tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 32 }}>Nessun veicolo trovato</td></tr>
              )}
              {visible.map(v => (
                <tr key={v.id}>
                  <td><strong>{v.targa}</strong></td>
                  <td style={{ color: 'var(--text-2)' }}>{v.tipo}</td>
                  <td>{v.modello}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, background: 'var(--surface-2)', borderRadius: 99, height: 6, minWidth: 60 }}>
                        <div style={{ width: `${v.batteria}%`, height: '100%', borderRadius: 99, background: batteryColor(v.batteria) }} />
                      </div>
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-2)', minWidth: 32 }}>{v.batteria}%</span>
                    </div>
                  </td>
                  <td><span className={statoBadge(v.stato)}>{v.stato}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => openEdit(v)}>Modifica</button>
                      <button className="btn btn-danger"    style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setDeleteId(v.id); setModal('delete') }}>Elimina</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal === 'form' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Modifica veicolo' : 'Nuovo veicolo'}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Targa</label>
                <input value={form.targa} onChange={e => setForm(f => ({ ...f, targa: e.target.value }))} placeholder="EV-009" />
                {errors.targa && <span className="error">{errors.targa}</span>}
              </div>
              <div className="form-group">
                <label>Tipo</label>
                <select value={form.tipo} onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}>
                  {TIPI.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Modello</label>
              <input value={form.modello} onChange={e => setForm(f => ({ ...f, modello: e.target.value }))} placeholder="es. Renault Zoe" />
              {errors.modello && <span className="error">{errors.modello}</span>}
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Stato</label>
                <select value={form.stato} onChange={e => setForm(f => ({ ...f, stato: e.target.value }))}>
                  <option value="disponibile">Disponibile</option>
                  <option value="in uso">In uso</option>
                  <option value="manutenzione">Manutenzione</option>
                </select>
              </div>
              <div className="form-group">
                <label>Batteria (%)</label>
                <input type="number" min={0} max={100} value={form.batteria} onChange={e => setForm(f => ({ ...f, batteria: e.target.value }))} />
                {errors.batteria && <span className="error">{errors.batteria}</span>}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Annulla</button>
              <button className="btn btn-primary"   onClick={saveForm}>{editId ? 'Salva modifiche' : 'Aggiungi'}</button>
            </div>
          </div>
        </div>
      )}

      {modal === 'delete' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <h3>Elimina veicolo</h3>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Sei sicuro di voler eliminare questo veicolo? L'operazione non è reversibile.</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Annulla</button>
              <button className="btn btn-danger"    onClick={confirmDelete}>Elimina</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}