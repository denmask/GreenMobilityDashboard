import { useState } from 'react'
import initialStations from '../data/stations.json'

const emptyForm = { nome: '', bici_disponibili: 5, slot_totali: 10, stato: 'attiva' }

function occupancyColor(disp, tot) {
  const r = disp / tot
  if (r > 0.5) return 'var(--green)'
  if (r > 0.2) return 'var(--amber)'
  return 'var(--red)'
}

export default function Stazioni() {
  const [stations, setStations]  = useState(initialStations)
  const [search, setSearch]      = useState('')
  const [filterStato, setFilter] = useState('tutti')
  const [modal, setModal]        = useState(null)
  const [form, setForm]          = useState(emptyForm)
  const [editId, setEditId]      = useState(null)
  const [deleteId, setDeleteId]  = useState(null)
  const [errors, setErrors]      = useState({})

  const visible = stations.filter(s =>
    s.nome.toLowerCase().includes(search.toLowerCase()) &&
    (filterStato === 'tutti' || s.stato === filterStato)
  )

  function validate() {
    const e = {}
    if (!form.nome.trim()) e.nome = 'Nome obbligatorio'
    if (Number(form.slot_totali) < 1) e.slot_totali = 'Almeno 1 slot'
    if (Number(form.bici_disponibili) < 0) e.bici_disponibili = 'Valore non valido'
    if (Number(form.bici_disponibili) > Number(form.slot_totali)) e.bici_disponibili = 'Non può superare gli slot totali'
    return e
  }

  function openAdd() {
    setForm(emptyForm); setEditId(null); setErrors({}); setModal('form')
  }

  function openEdit(s) {
    setForm({ nome: s.nome, bici_disponibili: s.bici_disponibili, slot_totali: s.slot_totali, stato: s.stato })
    setEditId(s.id); setErrors({}); setModal('form')
  }

  function saveForm() {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    if (editId) {
      setStations(prev => prev.map(s => s.id === editId
        ? { ...s, ...form, bici_disponibili: Number(form.bici_disponibili), slot_totali: Number(form.slot_totali) }
        : s))
    } else {
      const newId = Math.max(...stations.map(s => s.id)) + 1
      setStations(prev => [...prev, { ...form, id: newId, bici_disponibili: Number(form.bici_disponibili), slot_totali: Number(form.slot_totali) }])
    }
    setModal(null)
  }

  function confirmDelete() {
    setStations(prev => prev.filter(s => s.id !== deleteId))
    setModal(null)
  }

  return (
    <div>
      <div className="page-header">
        <h1>Stazioni Bike-Sharing</h1>
        <p>Gestione stazioni e disponibilità biciclette</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Stazioni attive</div>
          <div className="stat-value">{stations.filter(s => s.stato === 'attiva').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Bici disponibili</div>
          <div className="stat-value">{stations.reduce((a, s) => a + s.bici_disponibili, 0)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Slot totali</div>
          <div className="stat-value">{stations.reduce((a, s) => a + s.slot_totali, 0)}</div>
        </div>
      </div>

      <div className="filter-bar">
        <input placeholder="Cerca stazione..." value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
        <select value={filterStato} onChange={e => setFilter(e.target.value)}>
          <option value="tutti">Tutti gli stati</option>
          <option value="attiva">Attiva</option>
          <option value="manutenzione">Manutenzione</option>
        </select>
        <button className="btn btn-primary" onClick={openAdd}>+ Aggiungi stazione</button>
      </div>

      <div className="grid-2">
        {visible.map(s => (
          <div key={s.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>🚲 {s.nome}</div>
                <span className={s.stato === 'attiva' ? 'badge badge-green' : 'badge badge-amber'}>{s.stato}</span>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => openEdit(s)}>Modifica</button>
                <button className="btn btn-danger"    style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setDeleteId(s.id); setModal('delete') }}>Elimina</button>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-2)' }}>Bici disponibili</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{s.bici_disponibili} / {s.slot_totali}</span>
              </div>
              <div style={{ background: 'var(--surface-2)', borderRadius: 99, height: 8 }}>
                <div style={{ width: `${(s.bici_disponibili / s.slot_totali) * 100}%`, height: '100%', borderRadius: 99, background: occupancyColor(s.bici_disponibili, s.slot_totali) }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {modal === 'form' && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editId ? 'Modifica stazione' : 'Nuova stazione'}</h3>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <div className="form-group">
              <label>Nome stazione</label>
              <input value={form.nome} onChange={e => setForm(f => ({ ...f, nome: e.target.value }))} placeholder="es. Piazza Repubblica" />
              {errors.nome && <span className="error">{errors.nome}</span>}
            </div>
            <div className="grid-2">
              <div className="form-group">
                <label>Bici disponibili</label>
                <input type="number" min={0} value={form.bici_disponibili} onChange={e => setForm(f => ({ ...f, bici_disponibili: e.target.value }))} />
                {errors.bici_disponibili && <span className="error">{errors.bici_disponibili}</span>}
              </div>
              <div className="form-group">
                <label>Slot totali</label>
                <input type="number" min={1} value={form.slot_totali} onChange={e => setForm(f => ({ ...f, slot_totali: e.target.value }))} />
                {errors.slot_totali && <span className="error">{errors.slot_totali}</span>}
              </div>
            </div>
            <div className="form-group">
              <label>Stato</label>
              <select value={form.stato} onChange={e => setForm(f => ({ ...f, stato: e.target.value }))}>
                <option value="attiva">Attiva</option>
                <option value="manutenzione">Manutenzione</option>
              </select>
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
              <h3>Elimina stazione</h3>
              <button className="modal-close" onClick={() => setModal(null)}>×</button>
            </div>
            <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Vuoi davvero eliminare questa stazione?</p>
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