import { useEffect, useMemo, useState } from "react";

import { supabase } from "../services/supabase";

// =====================================================
// COMPONENTS
// =====================================================

import KpiCard from "../components/KPI/KpiCard";

import HCTrendChart from "../components/Charts/HCTrendChart";
import AttritionChart from "../components/Charts/AttritionChart";
import HiringChart from "../components/Charts/HiringChart";

import DashboardFilter from "../components/Filters/DashboardFilter";

import HCDetailTable from "../components/Tables/HCDetailTable";

export default function Dashboard() {
  // =====================================================
  // FILTER STATE
  // =====================================================

  const [startDate, setStartDate] =
    useState("2026-01-01");

  const [endDate, setEndDate] =
    useState("2026-12-31");

  const [selectedOPG, setSelectedOPG] =
    useState("");

  const [selectedProject, setSelectedProject] =
    useState("");

  const [selectedChannel, setSelectedChannel] =
    useState("");

  // =====================================================
  // DROPDOWN OPTIONS
  // =====================================================

  const [opgOptions, setOpgOptions] =
    useState([]);

  const [projectOptions, setProjectOptions] =
    useState([]);

  const [channelOptions, setChannelOptions] =
    useState([]);

  // =====================================================
  // DATA STATE
  // =====================================================

  const [dashboardData, setDashboardData] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  // =====================================================
  // LOAD FILTER OPTIONS
  // =====================================================

  const loadFilterOptions = async () => {
    try {
      // =========================================
      // OPG
      // =========================================

      const { data: opgData } =
        await supabase
          .from("employees")
          .select("opg");

      // =========================================
      // PROJECT
      // =========================================

      const { data: projectData } =
        await supabase
          .from("employees")
          .select("project");

      // =========================================
      // CHANNEL
      // =========================================

      const { data: channelData } =
        await supabase
          .from("employees")
          .select("channel");

      // =========================================
      // UNIQUE VALUES
      // =========================================

      const uniqueOPG = [
        ...new Set(
          (opgData || [])
            .map((x) => x.opg)
            .filter(Boolean)
        ),
      ];

      const uniqueProject = [
        ...new Set(
          (projectData || [])
            .map((x) => x.project)
            .filter(Boolean)
        ),
      ];

      const uniqueChannel = [
        ...new Set(
          (channelData || [])
            .map((x) => x.channel)
            .filter(Boolean)
        ),
      ];

      setOpgOptions(uniqueOPG);

      setProjectOptions(uniqueProject);

      setChannelOptions(uniqueChannel);
    } catch (err) {
      console.error(err);
    }
  };

  // =====================================================
  // LOAD DASHBOARD
  // =====================================================

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const { data, error } =
        await supabase.rpc(
          "sp_generate_hc_monthly_dashboard",
          {
            p_start_date: startDate,
            p_end_date: endDate,

            p_opg:
              selectedOPG || null,

            p_project:
              selectedProject || null,

            p_channel:
              selectedChannel || null,
          }
        );

      if (error) {
        console.error(error);

        alert(JSON.stringify(error));

        return;
      }

      setDashboardData(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    loadDashboard();

    loadFilterOptions();
  }, []);

  // =====================================================
  // KPI SUMMARY
  // =====================================================

  const summary = useMemo(() => {
    if (!dashboardData.length) {
      return {
        startingHC: 0,
        endingHC: 0,
        totalAttrition: 0,
        totalHire: 0,
        attritionPercent: 0,
      };
    }

    const latest =
      dashboardData[
        dashboardData.length - 1
      ];

    const totalHire =
      dashboardData.reduce(
        (sum, item) => {
          return (
            sum +
            Number(
              item.new_hire_contract || 0
            ) +
            Number(
              item.new_hire_dw || 0
            ) +
            Number(
              item.new_hire_mutation || 0
            )
          );
        },
        0
      );

    const totalAttrition =
      dashboardData.reduce(
        (sum, item) => {
          return (
            sum +
            Number(
              item.total_attrition || 0
            )
          );
        },
        0
      );

    return {
      startingHC:
        latest.starting_hc || 0,

      endingHC:
        latest.ending_hc || 0,

      totalAttrition,

      totalHire,

      attritionPercent:
        latest.attrition_percent || 0,
    };
  }, [dashboardData]);


const chartData = dashboardData.map(item => ({

  ...item,

  external_attrition:

    Number(item.total_attrition || 0)

    -

    Number(item.internal_attrition || 0)

}));
  
  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">
          HC Analytics Dashboard
        </h1>

        <p className="text-gray-500 mt-1">
          Workforce Analytics &
          Attrition Monitoring
        </p>
      </div>

      {/* =====================================================
          FILTERS
      ===================================================== */}

      <DashboardFilter
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
        selectedOPG={selectedOPG}
        setSelectedOPG={
          setSelectedOPG
        }
        selectedProject={
          selectedProject
        }
        setSelectedProject={
          setSelectedProject
        }
        selectedChannel={
          selectedChannel
        }
        setSelectedChannel={
          setSelectedChannel
        }
        opgOptions={opgOptions}
        projectOptions={projectOptions}
        channelOptions={channelOptions}
        onApply={loadDashboard}
        loading={loading}
      />

      {/* =====================================================
          KPI CARDS
      ===================================================== */}

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <KpiCard
          title="Starting HC"
          value={summary.startingHC}
        />

        <KpiCard
          title="Ending HC"
          value={summary.endingHC}
        />

        <KpiCard
          title="Total Attrition"
          value={
            summary.totalAttrition
          }
        />

        <KpiCard
          title="Total Hire"
          value={summary.totalHire}
        />

        <KpiCard
          title="Attrition %"
          value={`${summary.attritionPercent}%`}
        />
      </div>

      {/* =====================================================
          HC TREND
      ===================================================== */}

      <div className="mb-6">
        <HCTrendChart
          data={dashboardData}
        />
      </div>

      {/* =====================================================
          ATTRITION CHART
      ===================================================== */}

      <div className="mb-6">
        <AttritionChart
          data={chartData}
        />
      </div>

      {/* =====================================================
          HIRING CHART
      ===================================================== */}

      <div className="mb-6">
        <HiringChart
          data={dashboardData}
        />
      </div>

      {/* =====================================================
          DETAIL TABLE
      ===================================================== */}

      <HCDetailTable
        data={dashboardData}
      />
    </div>
  );
}