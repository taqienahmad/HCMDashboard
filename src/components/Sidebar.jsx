export default function Sidebar({ page, setPage }) {

  const menus = [
    'dashboard',
    'etl',
    'movement',
    'rollback',
  ]

  return (

    <div className="w-72 bg-slate-900 text-white min-h-screen p-6">

      {/* LOGO */}
      <div className="mb-10">

        <h1 className="text-3xl font-bold">
          HC Analytics
        </h1>

        <p className="text-slate-400 mt-2 text-sm">
          Enterprise Workforce Platform
        </p>

      </div>

      {/* MENU */}
      <div className="space-y-3">

        {menus.map((menu) => (

          <button
            key={menu}
            onClick={() => setPage(menu)}
            className={`
              w-full
              text-left
              px-5
              py-4
              rounded-2xl
              transition-all
              font-medium

              ${
                page === menu
                  ? 'bg-white text-slate-900'
                  : 'bg-slate-800 hover:bg-slate-700'
              }
            `}
          >

            {menu.toUpperCase()}

          </button>

        ))}

      </div>

    </div>
  )
}