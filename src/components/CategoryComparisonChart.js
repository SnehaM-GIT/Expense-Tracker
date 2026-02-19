import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Title,
} from "chart.js";
import { getCategoryTotalsForMonth } from "../services/expenseService";


ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend, Title);

export default function CategoryComparisonChart({ userId, year }) {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!userId) return;

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        const months = [...Array(12)].map((_, i) => i + 1);
        const labels = months.map(
          (m) => new Date(0, m - 1).toLocaleString("default", { month: "short" })
        );

        //category total monthly total for 12 months 
        const datasetsMap = {};

        //total for each month 
        for (const month of months) {
          const totals = await getCategoryTotalsForMonth(userId, month, year);

          if (Array.isArray(totals)) {
            totals.forEach(([categoryName, total]) => {
              if (!datasetsMap[categoryName]) datasetsMap[categoryName] = Array(12).fill(0);
              datasetsMap[categoryName][month - 1] = total;
            });
          }
        }

        
        const datasets = Object.entries(datasetsMap).map(([name, data], i) => ({
          label: name,
          data,
          backgroundColor: `hsl(${(i * 40) % 360}, 70%, 60%)`,
        }));

        setChartData({ labels, datasets });
      } catch (err) {
        console.error("Error fetching chart data:", err);
        setError("Failed to load comparison chart");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [userId, year]);


  if (loading) return <p style={{ textAlign: "center" }}>Loading chart...</p>;
  if (error) return <p style={{ color: "red", textAlign: "center" }}>{error}</p>;
  if (!chartData || chartData.datasets.length === 0)
    return <p style={{ textAlign: "center" }}>No data available for {year}</p>;
/*
  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: `Category Comparison (${year})`,
        font: { size: 20 },
      },
      legend: { position: "top" },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: "Total Amount (₹)" },
      },
      x: {
        title: { display: true, text: "Month" },
      },
    },
  };
*/

const options = {
  responsive: true,
  plugins: {
    legend: {
      position: "top",
    },
    title: {
      display: true,
      text: `Category Comparison for ${year}`,
      font: { size: 18 }
    },
  },
  scales: {
    x: {
      stacked: false,
      ticks: {
        font: { size: 14 },
      },
      grid: { display: false },
    },
    y: {
      beginAtZero: true,
      ticks: {
        font: { size: 14 },
      },
      grid: { color: "#eee" },
    },
  },
  
  datasets: {
    bar: {
      barThickness: 10,       
      maxBarThickness: 40,    
      categoryPercentage: 0.6, 
      barPercentage: 0.8,    
    },
  },
};

  return (
    <div style={{ width: "100%", margin: "40px auto" }}>
      <Bar data={chartData} options={options} />
    </div>
  );
}
