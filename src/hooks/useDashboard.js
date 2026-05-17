import { useEffect, useState } from "react";

import { getHCAnalytics }

from "../services/analyticsService";

export default function useDashboard(filters) {

  const [loading, setLoading] = useState(false);

  const [data, setData] = useState([]);

  async function loadData() {

    try {

      setLoading(true);

      const result = await getHCAnalytics(filters);

      setData(result);

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  }

  useEffect(() => {

    loadData();

  }, [

    filters.startDate,
    filters.endDate,
    filters.opg,
    filters.project,
    filters.channel

  ]);

  return {

    loading,
    data,
    reload: loadData

  };

}