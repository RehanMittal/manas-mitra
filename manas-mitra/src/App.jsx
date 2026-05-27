import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { UserProvider } from './context/UserContext'
import Onboarding from './screens/Onboarding'
import Auth from './screens/Auth'
import MoodCheckin from './screens/MoodCheckin'
import Chatbot from './screens/Chatbot'
import PeerSupport from './screens/PeerSupport'
import CounselorBooking from './screens/CounselorBooking'
import AdminDashboard from './screens/AdminDashboard'
import Home from './screens/Home'
import MitraCompanion from './screens/MitraCompanion'
import WellnessZone from './screens/WellnessZone'
import SOS from './screens/SOS'
import DigitalTwin from './screens/DigitalTwin'
import ResetButton from './screens/ResetButton'
import Insights from './screens/Insights'
import './index.css'

export default function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <div className="app-container">
          <Routes>
            <Route path="/" element={<Onboarding />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/home" element={<Home />} />
            <Route path="/mood" element={<MoodCheckin />} />
            <Route path="/chat" element={<Chatbot />} />
            <Route path="/mitra" element={<MitraCompanion />} />
            <Route path="/wellness" element={<WellnessZone />} />
            <Route path="/sos" element={<SOS />} />
            <Route path="/twin" element={<DigitalTwin />} />
            <Route path="/reset" element={<ResetButton />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/peers" element={<PeerSupport />} />
            <Route path="/counselor" element={<CounselorBooking />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </BrowserRouter>
    </UserProvider>
  )
}
