export default function DashboardFilter({
  startDate,
  setStartDate,

  endDate,
  setEndDate,

  selectedOPG,
  setSelectedOPG,

  selectedProject,
  setSelectedProject,

  selectedChannel,
  setSelectedChannel,

  opgOptions,
  projectOptions,
  channelOptions,

  onApply,

  loading,
}) {
  return (
    <div className="bg-white rounded-2xl shadow p-5 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* START DATE */}

        <div>
          <label className="text-sm text-gray-600">
            Start Date
          </label>

          <input
            type="date"
            value={startDate}
            onChange={(e) =>
              setStartDate(e.target.value)
            }
            className="w-full border rounded-lg px-3 py-2 mt-1"
          />
        </div>

        {/* END DATE */}

        <div>
          <label className="text-sm text-gray-600">
            End Date
          </label>

          <input
            type="date"
            value={endDate}
            onChange={(e) =>
              setEndDate(e.target.value)
            }
            className="w-full border rounded-lg px-3 py-2 mt-1"
          />
        </div>

        {/* OPG */}

        <div>
          <label className="text-sm text-gray-600">
            OPG
          </label>

          <select
            value={selectedOPG}
            onChange={(e) =>
              setSelectedOPG(
                e.target.value
              )
            }
            className="w-full border rounded-lg px-3 py-2 mt-1"
          >
            <option value="">
              All OPG
            </option>

            {opgOptions.map((opg) => (
              <option
                key={opg}
                value={opg}
              >
                {opg}
              </option>
            ))}
          </select>
        </div>

        {/* PROJECT */}

        <div>
          <label className="text-sm text-gray-600">
            Project
          </label>

          <select
            value={selectedProject}
            onChange={(e) =>
              setSelectedProject(
                e.target.value
              )
            }
            className="w-full border rounded-lg px-3 py-2 mt-1"
          >
            <option value="">
              All Project
            </option>

            {projectOptions.map(
              (project) => (
                <option
                  key={project}
                  value={project}
                >
                  {project}
                </option>
              )
            )}
          </select>
        </div>

        {/* CHANNEL */}

        <div>
          <label className="text-sm text-gray-600">
            Channel
          </label>

          <select
            value={selectedChannel}
            onChange={(e) =>
              setSelectedChannel(
                e.target.value
              )
            }
            className="w-full border rounded-lg px-3 py-2 mt-1"
          >
            <option value="">
              All Channel
            </option>

            {channelOptions.map(
              (channel) => (
                <option
                  key={channel}
                  value={channel}
                >
                  {channel}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      {/* BUTTON */}

      <div className="mt-5">
        <button
          onClick={onApply}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-xl"
        >
          {loading
            ? "Loading..."
            : "Apply Filter"}
        </button>
      </div>
    </div>
  );
}