import { createContext, useContext, useState } from 'react'

const UserContext = createContext(null)

export const COLLEGES = [
  // ── Medical / NMC Recognised ──────────────────────────────
  'Al-Falah University (Medical)',
  'AIIMS New Delhi',
  'AIIMS Bhopal',
  'AIIMS Jodhpur',
  'AIIMS Patna',
  'AIIMS Rishikesh',
  'AIIMS Raipur',
  'Maulana Azad Medical College, Delhi',
  'Lady Hardinge Medical College, Delhi',
  'University College of Medical Sciences, Delhi',
  'Grant Medical College, Mumbai',
  'Seth GS Medical College, Mumbai',
  'KEM Hospital & Medical College, Mumbai',
  'Lokmanya Tilak Municipal Medical College, Mumbai',
  'BJ Medical College, Pune',
  'Armed Forces Medical College (AFMC), Pune',
  'Madras Medical College, Chennai',
  'Stanley Medical College, Chennai',
  'Kilpauk Medical College, Chennai',
  'Osmania Medical College, Hyderabad',
  'Gandhi Medical College, Hyderabad',
  'Bangalore Medical College & Research Institute',
  'MS Ramaiah Medical College, Bangalore',
  'Kasturba Medical College, Manipal',
  'Kasturba Medical College, Mangalore',
  'Jawaharlal Nehru Medical College, AMU Aligarh',
  'King George\'s Medical University (KGMU), Lucknow',
  'Moti Lal Nehru Medical College, Prayagraj',
  'Sarojini Naidu Medical College, Agra',
  'Institute of Medical Sciences, BHU Varanasi',
  'Patna Medical College & Hospital',
  'Darbhanga Medical College, Bihar',
  'Rajendra Institute of Medical Sciences (RIMS), Ranchi',
  'SCB Medical College, Cuttack',
  'Shyam Shah Medical College, Rewa',
  'Gandhi Medical College, Bhopal',
  'Sri Venkateswara Medical College, Tirupati',
  'Government Medical College, Kozhikode',
  'Government Medical College, Thiruvananthapuram',
  'Amrita Institute of Medical Sciences, Kochi',
  'Christian Medical College (CMC), Vellore',
  'Christian Medical College, Ludhiana',
  'Dayanand Medical College, Ludhiana',
  'Government Medical College, Chandigarh (GMCH)',
  'PGIMER, Chandigarh',
  'SMS Medical College, Jaipur',
  'RNT Medical College, Udaipur',
  'Sardar Patel Medical College, Bikaner',
  'Government Medical College, Surat',
  'BJ Medical College, Ahmedabad',
  'MP Shah Medical College, Jamnagar',
  'Goa Medical College',
  'Silchar Medical College, Assam',
  'Gauhati Medical College, Guwahati',
  'Regional Institute of Medical Sciences (RIMS), Imphal',
  'Indira Gandhi Medical College, Shimla',
  'Dr. Rajendra Prasad Government Medical College, Kangra',
  'Government Medical College, Jammu',
  'Government Medical College, Srinagar',
  'Sri Maharaja Gulab Singh Hospital & GMC, Jammu',
  // ── Central Universities ──────────────────────────────────
  'Delhi University',
  'Jawaharlal Nehru University (JNU)',
  'Jamia Millia Islamia',
  'Aligarh Muslim University (AMU)',
  'Banaras Hindu University (BHU)',
  'Hyderabad University',
  'Pondicherry University',
  'Tezpur University',
  // ── IITs ─────────────────────────────────────────────────
  'IIT Delhi',
  'IIT Bombay',
  'IIT Madras',
  'IIT Kanpur',
  'IIT Kharagpur',
  'IIT Roorkee',
  'IIT Guwahati',
  'IIT Hyderabad',
  'IIT Jodhpur',
  'IIT Patna',
  // ── NITs & Other Tech ─────────────────────────────────────
  'NIT Trichy',
  'NIT Warangal',
  'NIT Surathkal',
  'BITS Pilani',
  'BITS Goa',
  'BITS Hyderabad',
  'VIT Vellore',
  'SRM Institute of Science & Technology',
  // ── Private Universities ──────────────────────────────────
  'Amity University',
  'Lovely Professional University (LPU)',
  'Chandigarh University',
  'Manipal University',
  'Symbiosis International University',
  'Christ University, Bangalore',
  'Ashoka University',
  'OP Jindal Global University',
  // ── Other ─────────────────────────────────────────────────
  'Other College',
]

export function UserProvider({ children }) {
  const [user, setUser] = useState(null)
  // user shape: { name, email, college, role, gender, companionName, sosContacts }

  const login = (data) => setUser(data)
  const logout = () => setUser(null)
  const updateSosContacts = (contacts) => setUser(u => ({ ...u, sosContacts: contacts }))
  const updateSettings = (settings) => setUser(u => ({ ...u, ...settings }))

  return (
    <UserContext.Provider value={{ user, login, logout, updateSosContacts, updateSettings }}>
      {children}
    </UserContext.Provider>
  )
}

export const useUser = () => useContext(UserContext)
