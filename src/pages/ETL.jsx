import { useState } from "react";
import * as XLSX from "xlsx";
import Navbar from "../components/Navbar";
import { supabase } from "../services/supabase";
export default function ETL() {
  const [activeFile, setActiveFile] = useState(null);
  const [logFile, setLogFile] = useState(null);
  const [loading, setLoading] = useState(false);
  // =====================================================
  // CLEAN COLUMN NAME
  // =====================================================
  const cleanColumns = (rows) => {
    return rows.map((row) => {
      const cleaned = {};
      Object.keys(row).forEach((key) => {
        const cleanKey = key
          .toLowerCase()
          .trim()
          .replace(/ /g, "_")
          .replace(/\//g, "_")
          .replace(/\(/g, "")
          .replace(/\)/g, "")
          .replace(/-/g, "_");
        cleaned[cleanKey] = row[key];
      });
      return cleaned;
    });
  };
  // =====================================================
  // READ EXCEL
  // =====================================================
  const readExcel = async (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, {
            type: "array",
          });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(
            worksheet,
            {
              defval: "",
            }
          );
          resolve(cleanColumns(jsonData));
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
    });
  };
  // =====================================================
  // RUN ETL
  // =====================================================
  const runETL = async () => {
    try {
      setLoading(true);
      // =====================================================
      // VALIDATION
      // =====================================================
      if (!activeFile || !logFile) {
        alert("Please upload ACTIVE and LOG HISTORY files");
        return;
      }
      // =====================================================
      // READ FILES
      // =====================================================
      const cleanActive = await readExcel(activeFile);
      const cleanLog = await readExcel(logFile);
      console.log("ACTIVE:", cleanActive);
      console.log("LOG:", cleanLog);
      // =====================================================
      // VALIDATE REQUIRED COLUMN
      // =====================================================
      if (!cleanActive[0]?.nip) {
        alert("NIP column not found in ACTIVE file");
        return;
      }
      if (!cleanLog[0]?.nip) {
        alert("NIP column not found in LOG HISTORY file");
        return;
      }
// =====================================
// CLEAR STAGING ACTIVE
// =====================================
const { error: clearActiveError } = await supabase
  .from("staging_active")
  .delete()
  .neq("id", 0);
if (clearActiveError) {
  console.error(clearActiveError);
  alert(JSON.stringify(clearActiveError));
  return;
}
// =====================================
// CLEAR STAGING LOG HISTORY
// =====================================
const { error: clearLogError } = await supabase
  .from("staging_log_history")
  .delete()
  .neq("id", 0);
if (clearLogError) {
  console.error(clearLogError);
  alert(JSON.stringify(clearLogError));
  return;
}
      // =====================================================
      // INSERT ACTIVE
      // =====================================================
      const { error: activeError } = await supabase
        .from("staging_active")
        .insert(cleanActive);
      if (activeError) {
        console.error(activeError);
        alert(JSON.stringify(activeError));
        return;
      }
      // =====================================================
      // INSERT LOG HISTORY
      // =====================================================
      const { error: logError } = await supabase
        .from("staging_log_history")
        .insert(cleanLog);
      if (logError) {
        console.error(logError);
        alert(JSON.stringify(logError));
        return;
      }
      // =====================================================
      // RUN STORED PROCEDURE
      // =====================================================
      const { data, error: etlError } = await supabase
        .rpc("sp_run_hc_etl");
      console.log("ETL RESULT:", data);
      console.log("ETL ERROR:", etlError);
      if (etlError) {
        console.error(etlError);
        alert(`
ETL FAILED
${JSON.stringify(etlError)}
        `);
        return;
      }
      // =====================================================
      // SUCCESS
      // =====================================================
      alert(`
ETL SUCCESS
ACTIVE Rows : ${cleanActive.length}
LOG Rows : ${cleanLog.length}
      `);
    } catch (err) {
      console.error(err);
      alert(`
SYSTEM ERROR
${err.message}
      `);
    } finally {
      setLoading(false);
    }
  };
  // =====================================================
  // UI
  // =====================================================
  return (
    <div className="flex">
      <div className="flex-1 bg-gray-100 min-h-screen">
        <Navbar title="ETL Pipeline" />
        <div className="p-4">
          <div className="bg-white rounded-2xl shadow-lg p-6 max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-4 text-gray-800">
              Workforce ETL Pipeline
            </h1>
            {/* ACTIVE */}
            <div className="mb-4">
              <label className="block mb-1 font-semibold text-gray-700">
                Upload ACTIVE File
              </label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) =>
                  setActiveFile(e.target.files[0])
                }
                className="w-full border rounded-lg p-2"
              />
            </div>
            {/* LOG HISTORY */}
            <div className="mb-4">
              <label className="block mb-2 font-semibold text-gray-700">
                Upload LOG HISTORY File
              </label>
              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) =>
                  setLogFile(e.target.files[0])
                }
                className="w-full border rounded-lg p-2"
              />
            </div>
            {/* BUTTON */}
            <button
              onClick={runETL}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold shadow-lg"
            >
              {
                loading
                  ? "Running ETL..."
                  : "Run ETL Pipeline"
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}