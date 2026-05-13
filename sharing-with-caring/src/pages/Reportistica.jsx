import stats from '../data/stats.json'
import vehicles from '../data/vehicles.json'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const vehicleTypes = vehicles.reduce((acc, v) => {
  acc[v.tipo] = (acc[v.tipo] || 0) + 1
  return acc
}, {})

const pieData   = Object.entries(vehicleTypes).map(([name, value]) => ({ name, value }))
const pieColors = ['#22c55e','#3b82f6','#f59e0b','#ef4444']

const totalCo2   = stats.reduce((a, s) => a + s.co2_risparmiata, 0)
const totalTrips = stats.reduce((a, s) => a + s.viaggi, 0)
const totalKm    = stats.reduce((a, s) => a + s.km_percorsi, 0)

export default function Reportistica() {
  return (
    <div>
      <div className="page-header">
        <h1>Reportistica</h1>
        <p>Analisi dati, CO₂ risparmiata e utilizzo della flotta</p>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-label">CO₂ totale risparmiata</div>
          <div className="stat-value" style={{ color: 'var(--green-dark)' }}>{totalCo2}</div>
          <div className="stat-sub">kg nel 2025</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Viaggi totali</div>
          <div className="stat-value">{totalTrips.toLocaleString()}</div>
          <div className="stat-sub">anno 2025</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Km percorsi</div>
          <div className="stat-value">{totalKm.toLocaleString()}</div>
          <div className="stat-sub">totale annuo</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Media mensile</div>
          <div className="stat-value">{Math.round(totalTrips / 12)}</div>
          <div className="stat-sub">viaggi/mese</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>CO₂ risparmiata per mese (kg)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={stats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mese" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => [`${v} kg`, 'CO₂']} />
              <Bar dataKey="co2_risparmiata" fill="#22c55e" radius={[4,4,0,0]} name="CO₂ (kg)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Km percorsi per mese</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mese" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={v => [`${v} km`, 'Km percorsi']} />
              <Line type="monotone" dataKey="km_percorsi" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3 }} name="Km" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Composizione flotta</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name} (${value})`}>
                {pieData.map((_, i) => <Cell key={i} fill={pieColors[i % pieColors.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>Viaggi vs CO₂ risparmiata</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={stats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="mese" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="left"  tick={{ fontSize: 12 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left"  type="monotone" dataKey="viaggi"          stroke="#22c55e" strokeWidth={2} dot={false} name="Viaggi" />
              <Line yAxisId="right" type="monotone" dataKey="co2_risparmiata" stroke="#f59e0b" strokeWidth={2} dot={false} name="CO₂ (kg)" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}