import { supabase } from "./supabase";

export async function getHCAnalytics({

  startDate,
  endDate,

  opg,
  project,
  channel

}) {

  const { data, error } = await supabase.rpc(

    "sp_generate_hc_monthly_dashboard",

    {

      p_start_date: startDate,

      p_end_date: endDate,

      p_opg: opg || null,

      p_project: project || null,

      p_channel: channel || null

    }

  );

  if (error) {

    throw error;
  }

  return data || [];

}