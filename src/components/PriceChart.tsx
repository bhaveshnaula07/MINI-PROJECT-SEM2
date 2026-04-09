import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from "chart.js";

import { Bar } from "react-chartjs-2";
import { useMemo } from "react";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
);

type Props = {
  amazon: number;
  flipkart: number;
  myntra: number;
  croma: number;
  selectedId?: number;
};

function PriceChart({ amazon, flipkart, myntra, croma }: Props) {
  const data = useMemo(() => ({
    labels: ["Amazon", "Flipkart", "Myntra", "Croma"],
    datasets: [
      {
        label: "Price ₹",
        data: [amazon, flipkart, myntra, croma],
        backgroundColor: ["#FF9900", "#2874F0", "#FC4C78", "#FFDB00"]
      }
    ]
  }), [amazon, flipkart, myntra, croma]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: 'y' as const,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(12, 16, 30, 0.95)',
        titleColor: '#f9d679',
        bodyColor: '#f5f4ef',
        borderColor: 'rgba(249, 214, 121, 0.3)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context: any) => `₹${context.parsed.x.toLocaleString()}`
        }
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#c8b69a',
          callback: (value: any) => `₹${value.toLocaleString()}`
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: '#c8b69a'
        }
      }
    }
  }), []);

  return (
    <div style={{ width: "100%", height: "200px", maxWidth: "400px" }}>
      <Bar data={data} options={options} />
    </div>
  );
}

export default PriceChart;