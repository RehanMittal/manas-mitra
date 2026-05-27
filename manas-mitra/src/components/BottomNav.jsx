import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Sparkles, Gamepad2, Users, BarChart2 } from 'lucide-react'

const items = [
  { icon: Home, label: 'Home', path: '/home' },
  { icon: Sparkles, label: 'Neuro AI', path: '/mitra' },
  { icon: Gamepad2, label: 'Wellness', path: '/wellness' },
  { icon: Users, label: 'Peers', path: '/peers' },
  { icon: BarChart2, label: 'Insights', path: '/insights' },
]

export default function BottomNav() {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <div className="bottom-nav">
      {items.map(({ icon: Icon, label, path }) => (
        <button key={path} className={`nav-item ${pathname === path ? 'active' : ''}`} onClick={() => navigate(path)}>
          <Icon size={22} />
          <span>{label}</span>
        </button>
      ))}
    </div>
  )
}
