import { Link, Route, Routes } from 'react-router-dom'
import { RefreshCw } from 'lucide-react'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Practice from './pages/Practice.jsx'
import Lessons from './pages/Lessons.jsx'
import History from './pages/History.jsx'
import { useAppData } from './context/AppData.jsx'

function Splash({ error, onRetry }) {
  return (
    <div className="splash">
      <div className="splash__inner">
        <div className="splash__mark">MI</div>
        {error ? (
          <>
            <h1>Can’t reach the studio</h1>
            <p className="splash__message">{error}</p>
            <button className="btn btn--accent" onClick={onRetry}>
              <RefreshCw size={16} /> Try again
            </button>
          </>
        ) : (
          <>
            <h1>Tuning up…</h1>
            <p>Loading your practice room</p>
          </>
        )}
      </div>
    </div>
  )
}

function NotFound() {
  return (
    <div className="card empty-state">
      <h2>That page isn’t in the studio</h2>
      <p>The route you followed doesn’t exist.</p>
      <Link className="btn btn--primary" to="/">
        Back to dashboard
      </Link>
    </div>
  )
}

export default function App() {
  const { loading, error, refresh } = useAppData()

  if (loading || error) return <Splash error={error} onRetry={refresh} />

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/history" element={<History />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}
