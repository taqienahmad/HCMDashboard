export default function Navbar({ title }) {

  return (

    <div className="bg-white shadow px-8 py-5 flex items-center justify-between">

      {/* LEFT */}
      <div>

        <h1 className="text-3xl font-bold text-slate-800">
          {title}
        </h1>

        <p className="text-slate-500 mt-1">
          Enterprise Workforce Analytics
        </p>

      </div>

      {/* RIGHT */}
      <div className="bg-slate-100 px-5 py-3 rounded-2xl">

        <p className="text-sm text-slate-500">
          Environment
        </p>

        <h2 className="font-bold text-green-600">
          PRODUCTION
        </h2>

      </div>

    </div>
  )
}