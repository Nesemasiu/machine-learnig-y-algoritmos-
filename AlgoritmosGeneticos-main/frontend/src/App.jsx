import React, { useState } from "react";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  CategoryScale,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(LineElement, PointElement, LinearScale, CategoryScale, Title, Tooltip, Legend);

export default function App() {
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  const [catalogo, setCatalogo] = useState([
    { id: 1, nombre: "Mini nevera", area: 0.25, beneficio: 40, stock: 5 },
    { id: 2, nombre: "Televisor 32\"", area: 0.1125, beneficio: 60, stock: 6 },
    { id: 3, nombre: "Lavadora", area: 0.36, beneficio: 90, stock: 300 },
    { id: 4, nombre: "Microondas", area: 0.2, beneficio: 25, stock: 8 },
    { id: 5, nombre: "Aire acondicionado", area: 0.27, beneficio: 110, stock: 2 },
    { id: 6, nombre: "Licuadora", area: 0.04, beneficio: 8, stock: 10 },
    { id: 7, nombre: "Nevera grande", area: 0.6, beneficio: 220, stock: 2 },
    { id: 8, nombre: "Horno eléctrico", area: 0.36, beneficio: 65, stock: 3 },
    { id: 9, nombre: "Aspiradora", area: 0.0875, beneficio: 28, stock: 6 },
    { id: 10, nombre: "Plancha", area: 0.06, beneficio: 10, stock: 12 },
    { id: 11, nombre: "Cocina a gas", area: 0.48, beneficio: 130, stock: 2 },
    { id: 12, nombre: "Extractor cocina", area: 0.18, beneficio: 45, stock: 4 },
  ]);

  const [params, setParams] = useState({
    population_size: 200,
    generations: 100,
    pc: 0.6,
    pm: 0.15,
    tournament_size: 3,
    elitism: true,
    seed: 42,
    selection_type: "torneo",
  });

  const run = async () => {
    setRunning(true);
    setResult(null);
    try {
      const res = await fetch("http://localhost:5000/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...params, catalogo }),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      alert("No se pudo conectar con el backend.\nError: " + err.message);
    } finally {
      setRunning(false);
    }
  };

  const downloadJSON = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "resultados_ejemplo.json";
    a.click();
  };

  const handleCatalogChange = (index, field, value) => {
    const updated = [...catalogo];
    updated[index][field] = field === "nombre" ? value : parseFloat(value);
    setCatalogo(updated);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 py-10 flex justify-center font-sans">
      <div className="w-[90%] max-w-[1300px] bg-[#121212] shadow-2xl rounded-2xl p-10 border border-gray-800">
        <h1 className="text-3xl font-bold text-center mb-10 text-blue-400 tracking-wide">
          ⚙️ Simulador GA — Optimización de Área
        </h1>

        {/* --- Catálogo --- */}
        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-3 text-gray-100 border-b border-gray-700 pb-2">
            1️⃣ Catálogo de artículos
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-700">
              <thead className="bg-[#1f1f1f] text-blue-400">
                <tr>
                  <th className="border border-gray-700 px-3 py-2">Nombre</th>
                  <th className="border border-gray-700 px-3 py-2">Área (m²)</th>
                  <th className="border border-gray-700 px-3 py-2">Beneficio ($)</th>
                  <th className="border border-gray-700 px-3 py-2">Stock</th>
                </tr>
              </thead>
              <tbody>
                {catalogo.map((art, i) => (
                  <tr key={art.id} className="even:bg-[#1a1a1a] hover:bg-[#222] transition">
                    <td className="border border-gray-800 px-2">
                      <input
                        className="w-full bg-transparent p-1 text-gray-100 border border-gray-600 rounded"
                        value={art.nombre}
                        onChange={(e) => handleCatalogChange(i, "nombre", e.target.value)}
                      />
                    </td>
                    <td className="border border-gray-800 px-2">
                      <input
                        type="number"
                        className="w-full bg-transparent p-1 text-gray-100 border border-gray-600 rounded"
                        value={art.area}
                        onChange={(e) => handleCatalogChange(i, "area", e.target.value)}
                      />
                    </td>
                    <td className="border border-gray-800 px-2">
                      <input
                        type="number"
                        className="w-full bg-transparent p-1 text-gray-100 border border-gray-600 rounded"
                        value={art.beneficio}
                        onChange={(e) => handleCatalogChange(i, "beneficio", e.target.value)}
                      />
                    </td>
                    <td className="border border-gray-800 px-2">
                      <input
                        type="number"
                        className="w-full bg-transparent p-1 text-gray-100 border border-gray-600 rounded"
                        value={art.stock}
                        onChange={(e) => handleCatalogChange(i, "stock", e.target.value)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* --- Parámetros --- */}
        <section className="mb-10">
          <h2 className="text-2xl font-semibold mb-3 text-gray-100 border-b border-gray-700 pb-2">
            2️⃣ Parámetros del algoritmo
          </h2>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              ["Población", "population_size"],
              ["Generaciones", "generations"],
              ["Prob. Cruce (Pc)", "pc"],
              ["Prob. Mutación (Pm)", "pm"],
              ["Torneo (k)", "tournament_size"],
              ["Semilla", "seed"],
            ].map(([label, key]) => (
              <label key={key} className="flex flex-col text-sm">
                {label}:
                <input
                  type="number"
                  step="any"
                  className="p-2 bg-[#1a1a1a] border border-gray-600 rounded-md mt-1 text-gray-100"
                  value={params[key]}
                  onChange={(e) =>
                    setParams({ ...params, [key]: parseFloat(e.target.value) })
                  }
                />
              </label>
            ))}

            {/* Checkbox elitismo */}
            <label className="flex flex-col justify-center text-sm">
              Elitismo:
              <input
                type="checkbox"
                checked={params.elitism}
                onChange={(e) =>
                  setParams({ ...params, elitism: e.target.checked })
                }
                className="w-5 h-5 mt-1 accent-blue-500"
              />
            </label>

            {/* Método de selección */}
            <label className="flex flex-col text-sm">
              Método de selección:
              <select
                value={params.selection_type}
                onChange={(e) => setParams({ ...params, selection_type: e.target.value })}
                className="p-2 bg-[#1a1a1a] border border-gray-600 rounded-md mt-1 text-gray-100"
              >
                <option value="torneo">Torneo</option>
                <option value="ruleta">Ruleta</option>
              </select>
            </label>
          </div>

          <div className="flex gap-4">
            <button
              onClick={run}
              disabled={running}
              className={`px-8 py-2 text-white font-semibold rounded-md shadow-md transition ${
                running
                  ? "bg-gray-600"
                  : "bg-blue-600 hover:bg-blue-700 hover:shadow-blue-700/30"
              }`}
            >
              {running ? "Ejecutando..." : "Ejecutar GA"}
            </button>

            <button
              onClick={downloadJSON}
              disabled={!result}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md shadow-md disabled:opacity-50"
            >
              Descargar resultados JSON
            </button>
          </div>
        </section>

        {/* --- Resultados --- */}
        {result && (
          <section>
            <h2 className="text-2xl font-semibold text-blue-400 mb-3">
              3️⃣ Resultados
            </h2>
            <p className="mb-4 text-gray-300">
              <b>Beneficio total:</b> ${result.mejor_beneficio.toLocaleString()} <br />
              <b>Área usada:</b> {result.mejor_area} m² ({result.utilizacion_area_percent}%)
            </p>

            {/* Lista artículos */}
            <h3 className="font-semibold mb-2 text-lg text-gray-200">Artículos seleccionados:</h3>
            <ul className="mb-6 list-disc list-inside text-sm text-gray-400">
              {result.articulos_seleccionados.map((a, i) => (
                <li key={i}>
                  {a.nombre} ×{a.cantidad} — Área: {a.total_area.toFixed(2)} m² — Beneficio: $
                  {a.total_beneficio.toFixed(2)}
                </li>
              ))}
            </ul>

            {/* Gráfica */}
            <div className="bg-[#1a1a1a] border border-gray-700 rounded-lg p-4 mb-8">
              <h3 className="text-lg font-semibold mb-2 text-blue-400">
                📈 Gráfica de convergencia
              </h3>
              <div style={{ height: "250px" }}>
                <Line
                  data={{
                    labels: result.historial.map((_, i) => i + 1),
                    datasets: [
                      {
                        label: "Mejor aptitud por generación",
                        data: result.historial,
                        borderColor: "#60A5FA",
                        tension: 0.25,
                        fill: false,
                      },
                    ],
                  }}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { labels: { color: "#ddd" } } },
                    scales: {
                      x: { ticks: { color: "#bbb" }, grid: { color: "#333" } },
                      y: { ticks: { color: "#bbb" }, grid: { color: "#333" } },
                    },
                  }}
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
