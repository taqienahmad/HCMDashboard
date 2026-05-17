import { useState } from 'react'

import Sidebar from './components/Sidebar'

import Dashboard from './pages/Dashboard'
import ETL from './pages/ETL'
import Movement from './pages/Movement'
import Rollback from './pages/Rollback'

export default function App() {

  const [page, setPage] = useState('dashboard')

  return (

    <div className="flex">

      {/* SIDEBAR */}
      <Sidebar
        page={page}
        setPage={setPage}
      />

      {/* CONTENT */}
      <div className="flex-1">

        {page === 'dashboard' && <Dashboard />}

        {page === 'etl' && <ETL />}

        {page === 'movement' && <Movement />}

        {page === 'rollback' && <Rollback />}

      </div>

    </div>
  )
}