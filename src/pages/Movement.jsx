import Navbar from '../components/Navbar'

export default function Movement() {

  return (

    <div className="flex-1 bg-slate-100 min-h-screen">

      <Navbar title="Movement Analytics" />

      <div className="p-8">

        <div className="bg-white rounded-3xl shadow p-8">

          <h2 className="text-2xl font-bold text-slate-800 mb-6">
            Movement Analytics Module
          </h2>

          <p className="text-slate-500">
            Workforce movement monitoring and analytics.
          </p>

        </div>

      </div>

    </div>
  )
}