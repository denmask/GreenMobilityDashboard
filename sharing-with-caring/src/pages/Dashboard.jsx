import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { LineChart, Line, PieChart, Pie, Cell, Legend, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import vehicles from '../data/vehicles.json'
import stations from '../data/stations.json'
import maintenances from '../data/maintenances.json'
import stats from '../data/stats.json'

const PIE_COLORS = ['#22c55e', '#3b82f6', '#f59e0b']

export default function Dashboard() {
  const flotta = useMemo(() => ({
    totale:      vehicles.length,
    disponibili: vehicles.filter(v => v.stato === 'disponibile').length,
    in_uso:      vehicles.filter(v => v.stato === 'in uso').length,
    manut:       vehicles.filter(v => v.stato === 'manutenzione').length,
  }), [])

  const biciDisponibili  = stations.reduce((a, s) => a + s.bici_disponibili, 0)
  const stazioniAttive   = stations.filter(s => s.stato === 'attiva').length
  const manutPendenti    = maintenances.filter(m => m.stato !== 'completato').length
  const totaleCo2        = stats.reduce((a, s) => a + s.co2_risparmiata, 0)

  const pieData = [
    { name: 'Disponibili', value: flotta.disponibili },
    { name: 'In uso',      value: flotta.in_uso },
    { name: 'Manutenzione',value: flotta.manut },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Panoramica in tempo reale del sistema di mobilità sostenibile</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <div className="stat-card">
          <div className="stat-label">Veicoli totali</div>
          <div className="stat-value">{flotta.totale}</div>
          <div className="stat-sub">{flotta.disponibili} disponibili ora</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Stazioni Bike</div>
          <div className="stat-value">{stazioniAttive}</div>
          <div className="stat-sub">{biciDisponibili} bici disponibili</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Manutenzioni</div>
          <div className="stat-value">{manutPendenti}</div>
          <div className="stat-sub">interventi in attesa</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">CO₂ Risparmiata</div>
          <div className="stat-value" style={{ color: 'var(--green-dark)' }}>{totaleCo2} kg</div>
          <div className="stat-sub">totale annuo 2025</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Viaggi mensili 2025</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={stats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mese" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line type="monotone" dataKey="viaggi" stroke="#22c55e" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Stato flotta veicoli</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={80} label>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1rem' }}>Ultime manutenzioni</h3>
          <Link to="/manutenzioni" className="btn btn-secondary" style={{ fontSize: '0.82rem' }}>Vedi tutto →</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Veicolo</th><th>Tipo intervento</th><th>Data</th><th>Tecnico</th><th>Stato</th>
              </tr>
            </thead>
            <tbody>
              {maintenances.slice(0, 4).map(m => (
                <tr key={m.id}>
                  <td><strong>{m.veicolo}</strong></td>
                  <td>{m.tipo}</td>
                  <td>{m.data}</td>
                  <td>{m.tecnico}</td>
                  <td>
                    <span className={
                      m.stato === 'completato' ? 'badge badge-green' :
                      m.stato === 'in attesa'  ? 'badge badge-amber' : 'badge badge-blue'
                    }>{m.stato}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}