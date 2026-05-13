import { useState } from 'react'
import initialMaint from '../data/maintenances.json'
import vehicles from '../data/vehicles.json'

const TIPI_INTERVENTO = ['Sostituzione batteria','Revisione freni','Controllo generale','Aggiornamento software','Pulizia e sanificazione','Sostituzione pneumatici','Riparazione motore']
const TECNICI         = ['Marco Bianchi','Laura Verdi','Sara Neri','Giorgio Russo']
const STEP_LABELS     = ['Veicolo','Intervento','Dettagli']
const emptyForm       = { veicolo: vehicles[0]?.targa || '', tipo: TIPI_INTERVENTO[0], priorita: 'media', data: '', tecnico: TECNICI[0], note: '' }

function prioritaBadge(p) {
  if (p === 'alta')  return 'badge badge-red'
  if (p === 'media') return 'badge badge-amber'
  return 'badge badge-green'
}

export default function Manutenzioni() {
  const [items, setItems]          = useState(initialMaint)
  const [filterStato, setFStato]   = useState('tutti')
  const [filterPrio, setFPrio]     = useState('tutti')
  const [showForm, setShowForm]    = useState(false)
  const [step, setStep]            = useState(0)
  const [form, setForm]            = useState(emptyForm)
  const [errors, setErrors]        = useState({})
  const [editId, setEditId]        = useState(null)
  const [deleteId, setDeleteId]    = useState(null)
  const [showDelete, setShowDelete]= useState(false)

  const visible = items.filter(m =>
    (filterStato === 'tutti' || m.stato    === filterStato) &&
    (filterPrio  === 'tutti' || m.priorita === filterPrio)
  )

  function validateStep(s) {
    const e = {}
    if (s === 0 && !form.veicolo) e.veicolo = 'Seleziona un veicolo'
    if (s === 1 && !form.tipo)    e.tipo    = 'Seleziona un tipo'
    if (s === 2 && !form.data)    e.data    = 'Data obbligatoria'
    return e
  }

  function nextStep() {
    const e = validateStep(step)
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({}); setStep(s => s + 1)
  }

  function prevStep() { setErrors({}); setStep(s => s - 1) }

  function openAdd() {
    setForm(emptyForm); setEditId(null); setStep(0); setErrors({}); setShowForm(true)
  }

  function openEdit(m) {
    setForm({ veicolo: m.veicolo, tipo: m.tipo, priorita: m.priorita, data: m.data, tecnico: m.tecnico, note: m.note || '' })
    setEditId(m.id); setStep(0); setErrors({}); setShowForm(true)
  }

  function submitForm() {
    const e = validateStep(2)
    if (Object.keys(e).length) { setErrors(e); return }
    if (editId) {
      setItems(prev => prev.map(m => m.id === editId ? { ...m, ...form } : m))
    } else {
      const newId = Math.max(...items.map(m => m.id)) + 1
      setItems(prev => [...prev, { ...form, id: newId, stato: 'in attesa' }])
    }
    setShowForm(false)
  }

  function changeStato(id, stato) {
    setItems(prev => prev.map(m => m.id === id ? { ...m, stato } : m))
  }

  function confirmDelete() {
    setItems(prev => prev.filter(m => m.id !== deleteId))
    setShowDelete(false)
  }

  return (
    <div>
      <div className="page-header">
        <h1>Manutenzioni</h1>
        <p>Prenotazione interventi e gestione guasti</p>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">In attesa</div>
          <div className="stat-value" style={{ color: 'var(--amber)' }}>{items.filter(m => m.stato === 'in attesa').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Programmati</div>
          <div className="stat-value" style={{ color: 'var(--blue)' }}>{items.filter(m => m.stato === 'programmato').length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completati</div>
          <div className="stat-value" style={{ color: 'var(--green-dark)' }}>{items.filter(m => m.stato === 'completato').length}</div>
        </div>
      </div>

      <div className="filter-bar">
        <select value={filterStato} onChange={e => setFStato(e.target.value)}>
          <option value="tutti">Tutti gli stati</option>
          <option value="in attesa">In attesa</option>
          <option value="programmato">Programmato</option>
          <option value="completato">Completato</option>
        </select>
        <select value={filterPrio} onChange={e => setFPrio(e.target.value)}>
          <option value="tutti">Tutte le priorità</option>
          <option value="alta">Alta</option>
          <option value="media">Media</option>
          <option value="bassa">Bassa</option>
        </select>
        <button className="btn btn-primary" onClick={openAdd}>+ Nuovo intervento</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Veicolo</th><th>Tipo intervento</th><th>Priorità</th><th>Data</th><th>Tecnico</th><th>Stato</th><th>Azioni</th></tr>
            </thead>
            <tbody>
              {visible.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: 'var(--text-3)', padding: 32 }}>Nessun intervento trovato</td></tr>
              )}
              {visible.map(m => (
                <tr key={m.id}>
                  <td><strong>{m.veicolo}</strong></td>
                  <td>{m.tipo}</td>
                  <td><span className={prioritaBadge(m.priorita)}>{m.priorita}</span></td>
                  <td>{m.data}</td>
                  <td>{m.tecnico}</td>
                  <td>
                    <select
                      value={m.stato}
                      onChange={e => changeStato(m.id, e.target.value)}
                      style={{ border: 'none', background: 'none', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
                        color: m.stato === 'completato' ? 'var(--green-dark)' : m.stato === 'in attesa' ? '#92400e' : '#1d4ed8'
                      }}
                    >
                      <option value="in attesa">in attesa</option>
                      <option value="programmato">programmato</option>
                      <option value="completato">completato</option>
                    </select>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-secondary" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => openEdit(m)}>Modifica</button>
                      <button className="btn btn-danger"    style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => { setDeleteId(m.id); setShowDelete(true) }}>Elimina</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <div className="modal-header">
              <h3>{editId ? 'Modifica intervento' : 'Nuovo intervento'}</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <div className="stepper">
              {STEP_LABELS.map((label, i) => (
                <div key={i} className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
                  <div className="step-circle">{i < step ? '✓' : i + 1}</div>
                  <div className="step-label">{label}</div>
                </div>
              ))}
            </div>

            {step === 0 && (
              <div className="form-group">
                <label>Veicolo</label>
                <select value={form.veicolo} onChange={e => setForm(f => ({ ...f, veicolo: e.target.value }))}>
                  {vehicles.map(v => <option key={v.id} value={v.targa}>{v.targa} — {v.modello}</option>)}
                </select>
                {errors.veicolo && <span className="error">{errors.veicolo}</span>}
              </div>
            )}

            {step === 1 && (
              <div>
                <div className="form-group">
                  <label>Tipo intervento</label>
                  <select value={form.tipo} onChange={e => setForm(f => ({ ...f, tipo: e.target.value }))}>
                    {TIPI_INTERVENTO.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Priorità</label>
                  <select value={form.priorita} onChange={e => setForm(f => ({ ...f, priorita: e.target.value }))}>
                    <option value="bassa">Bassa</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                  </select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <div className="grid-2">
                  <div className="form-group">
                    <label>Data intervento</label>
                    <input type="date" value={form.data} onChange={e => setForm(f => ({ ...f, data: e.target.value }))} />
                    {errors.data && <span className="error">{errors.data}</span>}
                  </div>
                  <div className="form-group">
                    <label>Tecnico assegnato</label>
                    <select value={form.tecnico} onChange={e => setForm(f => ({ ...f, tecnico: e.target.value }))}>
                      {TECNICI.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Note (opzionale)</label>
                  <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))} rows={3} style={{ resize: 'vertical' }} />
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
              {step > 0  && <button className="btn btn-secondary" onClick={prevStep}>← Indietro</button>}
              {step < 2  && <button className="btn btn-primary"   onClick={nextStep}>Avanti →</button>}
              {step === 2 && <button className="btn btn-primary"  onClick={submitForm}>{editId ? 'Salva' : 'Crea intervento'}</button>}
            </div>
          </div>
        </div>
      )}

      {showDelete && (
        <div className="modal-overlay" onClick={() => setShowDelete(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <h3>Elimina intervento</h3>
              <button className="modal-close" onClick={() => setShowDelete(false)}>×</button>
            </div>
            <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Vuoi davvero eliminare questo intervento?</p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowDelete(false)}>Annulla</button>
              <button className="btn btn-danger"    onClick={confirmDelete}>Elimina</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}