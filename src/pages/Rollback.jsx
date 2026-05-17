import Navbar from '../components/Navbar'

export default function Rollback() {

  return (

    <div className="flex-1 bg-slate-100 min-h-screen">

      <Navbar title="Rollback Analytics" />

      <div className="p-8">

        <div className="bg-white rounded-3xl shadow p-8">

          <h2 className="text-2xl font-bold text-slate-800 mb-6">
            Rollback Engine
          </h2>

          <p className="text-slate-500">
            Historical HC rollback and reconstruction engine.
          </p>

        </div>

      </div>

    </div>
  )
}