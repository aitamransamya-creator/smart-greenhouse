

import { useState, useEffect } from 'react'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import './App.css'
import Login from './Login'
import api from './services/api'

function App() {
  // États de la LED
  const [ledOn, setLedOn] = useState(false)
  const [ledLoading, setLedLoading] = useState(false)
  const [ledError, setLedError] = useState('')
  const [ledMessage, setLedMessage] = useState('')

  // États de la ventilation simulée
  const [ventilationOn, setVentilationOn] = useState(false)
  const [ventilationLoading, setVentilationLoading] = useState(false)
  const [ventilationError, setVentilationError] = useState('')
  const [ventilationMessage, setVentilationMessage] = useState('')

  // Utilisateur connecté
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user')
      return savedUser ? JSON.parse(savedUser) : null
    } catch {
      return null
    }
  })

  const isAdmin = user?.role === 'ADMIN'

  // Données du dashboard
  const [measurements, setMeasurements] = useState([])
  const [thresholds, setThresholds] = useState(null)
  const [alerts, setAlerts] = useState([])

  // États de chargement et erreurs
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const [thresholdError, setThresholdError] = useState('')
  const [alertError, setAlertError] = useState('')

  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [period, setPeriod] = useState('all')

  // Récupération automatique des données
  useEffect(() => {
    if (!user) return

    let active = true

    const fetchDashboardData = async () => {
      const results = await Promise.allSettled([
        api.get('/measurements/GREENHOUSE-01'),
        api.get('/thresholds/GREENHOUSE-01'),
        api.get('/alerts/GREENHOUSE-01'),
        api.get('/ventilation/GREENHOUSE-01')
      ])

      if (!active) return

      // Mesures
      if (results[0].status === 'fulfilled') {
        const result = results[0].value.data
        const records = Array.isArray(result)
          ? result
          : result.measurements || result.data || []

        setMeasurements(records)
        setError('')
      } else {
        setError(
          results[0].reason.response?.data?.message ||
          'Impossible de récupérer les mesures.'
        )
      }

      // État de la ventilation
      if (results[3].status === 'fulfilled') {
        setVentilationOn(
          results[3].value.data.ventilationState
        )
        setVentilationError('')
      } else {
        setVentilationError(
          results[3].reason.response?.data?.message ||
          'Impossible de récupérer l’état de la ventilation.'
        )
      }

      // Seuils
      if (results[1].status === 'fulfilled') {
        const result = results[1].value.data
        setThresholds(result.threshold || result)
        setThresholdError('')
      } else {
        setThresholds(null)
        setThresholdError(
          results[1].reason.response?.data?.message ||
          'Impossible de récupérer les seuils.'
        )
      }

      // Alertes
      if (results[2].status === 'fulfilled') {
        const result = results[2].value.data
        const records = Array.isArray(result)
          ? result
          : result.alerts || result.data || []

        setAlerts(records)
        setAlertError('')
      } else {
        setAlertError(
          results[2].reason.response?.data?.message ||
          'Impossible de récupérer les alertes.'
        )
      }

      setLoading(false)
      setRefreshing(false)
    }

    fetchDashboardData()

    const interval = setInterval(fetchDashboardData, 5000)

    return () => {
      active = false
      clearInterval(interval)
    }
  }, [user, refreshTrigger])

  // Déconnexion
  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setUser(null)
    setMeasurements([])
    setThresholds(null)
    setAlerts([])
    setLoading(true)
  }

  // Actualisation manuelle
  const handleRefresh = () => {
    setRefreshing(true)
    setRefreshTrigger(previous => previous + 1)
  }

  // Commande de ventilation simulée
  const handleVentilation = async () => {
    if (!isAdmin) return

    const newState = !ventilationOn

    setVentilationLoading(true)
    setVentilationError('')
    setVentilationMessage('')

    try {
      await api.put('/ventilation/GREENHOUSE-01', {
        state: newState
      })

      setVentilationOn(newState)

      setVentilationMessage(
        newState
          ? 'Ventilation activée avec succès !'
          : 'Ventilation désactivée avec succès !'
      )
    } catch (err) {
      console.error('Erreur commande ventilation :', err)

      setVentilationError(
        err.response?.data?.message ||
        'Impossible de modifier la ventilation.'
      )
    } finally {
      setVentilationLoading(false)
    }
  }

  // Connexion
  if (!user) {
    return (
      <Login
        onLogin={(loggedUser) => {
          localStorage.setItem('user', JSON.stringify(loggedUser))
          setUser(loggedUser)
          setLoading(true)
        }}
      />
    )
  }

  // Dernière mesure
  const latestMeasurement = measurements.length > 0
    ? [...measurements].sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      )[0]
    : null

  const temperature = latestMeasurement?.temperature
  const humidity = latestMeasurement?.humidity
const measurementSource = latestMeasurement?.source
  // Seuils récupérés depuis MongoDB
  const temperatureMin = thresholds?.temperatureMin
  const temperatureMax = thresholds?.temperatureMax
  const humidityMin = thresholds?.humidityMin
  const humidityMax = thresholds?.humidityMax

  // Alertes non résolues
  const activeAlerts = alerts.filter(
    alert => alert.resolved === false
  )

  // Trier les mesures par date
  const sortedMeasurements = [...measurements].sort(
    (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
  )

  // Filtrer les mesures selon la période
  const filteredMeasurements = sortedMeasurements.filter(item => {
    if (period === 'all') return true

    const date = new Date(item.timestamp)
    const now = new Date()

    if (period === 'today') {
      return date.toDateString() === now.toDateString()
    }

    const days = Number(period)
    const limit = new Date()
    limit.setDate(now.getDate() - days)

    return date >= limit
  })

  // Données des graphiques
  const chartMeasurements = filteredMeasurements.slice(-50)

  const data = chartMeasurements.map(item => ({
    heure: new Date(item.timestamp).toLocaleString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }),
    temperature: item.temperature,
    humidity: item.humidity
  }))

  // Historique : 20 dernières mesures
  const history = [...filteredMeasurements].reverse().slice(0, 20)

  
  // État général
  const greenhouseStatus =
    activeAlerts.some(alert => alert.severity === 'critical')
      ? 'critical'
      : activeAlerts.length > 0
        ? 'warning'
        : 'normal'

  // Diagnostic des causes de dégradation
  const greenhouseDiagnosis = activeAlerts
    .map(alert => alert.cause || alert.message)
    .filter((cause, index, list) => cause && list.indexOf(cause) === index)

    // Commande LED
  const handleLed = async () => {
    if (!isAdmin) return

    const newState = ledOn ? 'OFF' : 'ON'

    setLedLoading(true)
    setLedError('')
    setLedMessage('')

    try {
      await api.post('/led', { state: newState })

      setLedOn(newState === 'ON')

      setLedMessage(
        newState === 'ON'
          ? 'Commande d’allumage envoyée avec succès !'
          : 'Commande d’extinction envoyée avec succès !'
      )
    } catch (err) {
      console.error('Erreur commande LED :', err)

      setLedError(
        err.response?.data?.message ||
        'Impossible d’envoyer la commande LED.'
      )
    } finally {
      setLedLoading(false)
    }
  }

  // Exportation CSV
  const exportCSV = () => {
    if (filteredMeasurements.length === 0) return

    const headers = [
      'Date et heure',
      'Temperature (°C)',
      'Humidite (%)'
    ]

    const escapeCSV = value =>
      `"${String(value ?? '').replace(/"/g, '""')}"`

    const rows = filteredMeasurements.map(item => [
      new Date(item.timestamp).toLocaleString('fr-FR'),
      item.temperature,
      item.humidity
    ])

    const csvContent = [
      headers.map(escapeCSV).join(';'),
      ...rows.map(row => row.map(escapeCSV).join(';'))
    ].join('\r\n')

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'historique_smart_greenhouse.csv'

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    URL.revokeObjectURL(url)
  }

  return (
    <div className="dashboard">

      {/* En-tête */}
      <header className="header">
        <h1>🌱 Smart Greenhouse</h1>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          flexWrap: 'wrap'
        }}>
          <span className="status">
            ● {isAdmin ? 'Administrateur' : 'Utilisateur'} connecté
          </span>

          <button onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </header>

      <main className="main">

        <h2>Dashboard</h2>

        <p>Bienvenue dans votre serre intelligente.</p>

        {/* Actualisation */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '20px'
        }}>
          <button onClick={handleRefresh} disabled={refreshing}>
            {refreshing ? 'Actualisation...' : '🔄 Actualiser'}
          </button>

          <span>Actualisation automatique toutes les 5 secondes.</span>
        </div>

        {loading && <p>Chargement des données...</p>}

        {error && (
          <p style={{ color: 'red' }}>🔴 {error}</p>
        )}

        {/* Cartes principales */}
        <div className="cards">

          {/* Carte température */}
          <div className="card">
            <h3>🌡️ Température</h3>
            <p className="value">
              {temperature !== undefined ? `${temperature} °C` : '--'}
            </p>
            <span>Température actuelle</span>
          </div>

          {/* Carte humidité */}
          <div className="card">
            <h3>💧 Humidité</h3>
            <p className="value">
              {humidity !== undefined ? `${humidity} %` : '--'}
            </p>
            <span>Humidité actuelle</span>
          </div>
<div className="card">
  <h3>📡 Source des données</h3>
  <p className="value">
    {measurementSource === 'real'
      ? 'Données réelles'
      : measurementSource === 'simulated'
        ? 'Données simulées'
        : 'Source inconnue'}
  </p>
</div>
          {/* Carte LED : ADMIN uniquement */}
          {isAdmin && (
            <div className="card">
              <h3>💡 Commande LED</h3>
              <p className="value">{ledOn ? 'ON' : 'OFF'}</p>

              <button onClick={handleLed} disabled={ledLoading}>
                {ledLoading
                  ? 'Envoi...'
                  : ledOn
                    ? 'Éteindre'
                    : 'Allumer'}
              </button>

              {ledMessage && (
                <p style={{ color: 'green' }}>{ledMessage}</p>
              )}

              {ledError && (
                <p style={{ color: 'red' }}>{ledError}</p>
              )}
            </div>
          )}

          {/* Carte ventilation : ADMIN uniquement */}
          {isAdmin && (
            <div className="card">
              <h3>🌬️ Ventilation simulée</h3>
              <p className="value">{ventilationOn ? 'ON' : 'OFF'}</p>

              <button
                onClick={handleVentilation}
                disabled={ventilationLoading}
              >
                {ventilationLoading
                  ? 'Modification...'
                  : ventilationOn
                    ? 'Arrêter la ventilation'
                    : 'Activer la ventilation'}
              </button>

              {ventilationMessage && (
                <p style={{ color: 'green' }}>{ventilationMessage}</p>
              )}

              {ventilationError && (
                <p style={{ color: 'red' }}>{ventilationError}</p>
              )}

              <small style={{
                display: 'block',
                marginTop: '12px',
                lineHeight: '1.5'
              }}>
                Commande logicielle simulée, sans ventilateur physique.
              </small>
            </div>
          )}

        </div>

        {/* Seuils réels */}
        <div className="info">
          <h3>⚙️ Seuils de surveillance</h3>

          {thresholdError ? (
            <p style={{ color: 'red' }}>{thresholdError}</p>
          ) : thresholds ? (
            <div>
              <p>
                <strong>Température :</strong>{' '}
                {temperatureMin} °C à {temperatureMax} °C
              </p>

              <p>
                <strong>Humidité :</strong>{' '}
                {humidityMin} % à {humidityMax} %
              </p>

              <p>
                <strong>Surveillance :</strong>{' '}
                {thresholds.isActive ? 'Activée' : 'Désactivée'}
              </p>
            </div>
          ) : (
            <p>Chargement des seuils...</p>
          )}
        </div>

        {/* Alertes réelles */}
        <div className="info">
          <h3>🔔 Alertes du système</h3>

          {alertError ? (
            <p style={{ color: 'red' }}>{alertError}</p>
          ) : activeAlerts.length === 0 ? (
            <p style={{ color: 'green' }}>
              🟢 Aucune alerte active.
            </p>
          ) : (
            <>
              <p>
                Nombre d'alertes actives : <strong>{activeAlerts.length}</strong>
              </p>

              {activeAlerts.map((alert, index) => (
                <div
                  key={alert._id || index}
                  style={{
                    padding: '10px',
                    marginBottom: '10px',
                    borderLeft: '4px solid',
                    borderColor:
                      alert.severity === 'critical' ? 'red' : '#e69500',
                    backgroundColor: '#f8f8f8'
                  }}
                >
                  <p>
                    <strong>
                      {alert.severity === 'critical' ? '🔴' : '🟠'}{' '}
                      {alert.message}
                    </strong>
                  </p>

                  {alert.cause && <p>{alert.cause}</p>}

                  <small>
                    {alert.timestamp
                      ? new Date(alert.timestamp).toLocaleString('fr-FR')
                      : ''}
                  </small>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Graphique température */}
        <div className="info chart">
          <h3>🌡️ Évolution de la température</h3>

          {data.length === 0 ? (
            <p>Aucune donnée disponible pour le graphique.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="heure" />
                <YAxis unit=" °C" />
                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="temperature"
                  stroke="#e67e22"
                  strokeWidth={2}
                  dot={false}
                  name="Température"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Graphique humidité */}
        <div className="info chart">
          <h3>💧 Évolution de l'humidité</h3>

          {data.length === 0 ? (
            <p>Aucune donnée disponible pour le graphique.</p>
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="heure" />
                <YAxis unit=" %" />
                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="humidity"
                  stroke="#3498db"
                  strokeWidth={2}
                  dot={false}
                  name="Humidité"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        
        {/* État général */}
        <div className="info">
          <h3>🌱 État général de la serre</h3>

          {temperature === undefined || humidity === undefined ? (
            <p>En attente des mesures.</p>
          ) : thresholdError ? (
            <p>Impossible de déterminer l'état sans les seuils.</p>
          ) : thresholds?.isActive === false ? (
            <p>La surveillance des seuils est désactivée.</p>
          ) : greenhouseStatus === 'critical' ? (
            <p style={{ color: 'red', fontWeight: 'bold' }}>
              🔴 État critique : intervention nécessaire !
            </p>
          ) : greenhouseStatus === 'warning' ? (
            <p style={{ color: '#e69500', fontWeight: 'bold' }}>
              🟠 Attention : paramètres à surveiller.
            </p>
          ) : (
            <p style={{ color: 'green', fontWeight: 'bold' }}>
              🟢 Fonctionnement normal.
            </p>
          )}

          {greenhouseDiagnosis.length > 0 && (
            <div>
              <strong>Causes détectées :</strong>
              <ul>
                {greenhouseDiagnosis.map((cause, index) => (
                  <li key={index}>{cause}</li>
                ))}
              </ul>
            </div>
          )}

          <p>Données récupérées depuis le serveur Smart Greenhouse.</p>

          {latestMeasurement && (
            <p>
              Dernière mise à jour :{' '}
              {new Date(latestMeasurement.timestamp).toLocaleString('fr-FR', {
                timeZone: 'Africa/Casablanca',
                dateStyle: 'short',
                timeStyle: 'medium'
              })}
            </p>
          )}
        </div>

        {/* Historique */}
        <div className="info">
          <h3>📋 Historique des mesures</h3>

          <p>
            Consultez et exportez les mesures enregistrées dans MongoDB.
          </p>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '15px'
          }}>
            <label htmlFor="period">Filtrer par période :</label>

            <select
              id="period"
              value={period}
              onChange={e => setPeriod(e.target.value)}
              style={{ padding: '9px', borderRadius: '5px' }}
            >
              <option value="all">Toutes les mesures</option>
              <option value="today">Aujourd'hui</option>
              <option value="7">7 derniers jours</option>
              <option value="30">30 derniers jours</option>
            </select>

            <button
              onClick={exportCSV}
              disabled={filteredMeasurements.length === 0}
            >
              📥 Exporter en CSV
            </button>
          </div>

          <p>
            Nombre de mesures : <strong>{filteredMeasurements.length}</strong>
          </p>

          {history.length === 0 ? (
            <p>Aucune mesure enregistrée pour cette période.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'center'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#e8f5e9' }}>
                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>
                      Date et heure
                    </th>

                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>
                      Température
                    </th>

                    <th style={{ padding: '12px', border: '1px solid #ddd' }}>
                      Humidité
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((item, index) => (
                    <tr key={item._id || index}>
                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        {new Date(item.timestamp).toLocaleString('fr-FR')}
                      </td>

                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        {item.temperature} °C
                      </td>

                      <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                        {item.humidity} %
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p style={{
            marginTop: '12px',
            fontSize: '13px',
            color: '#666'
          }}>
            Le tableau affiche les 20 dernières mesures de la période sélectionnée.
          </p>
        </div>

        {/* Pied de page */}
        <footer style={{
          textAlign: 'center',
          padding: '20px',
          marginTop: '20px',
          color: '#666'
        }}>
          <p>
            🌱 Smart Greenhouse - Système intelligent de surveillance de serre
          </p>
        </footer>

      </main>
    </div>
  )
}

export default App
