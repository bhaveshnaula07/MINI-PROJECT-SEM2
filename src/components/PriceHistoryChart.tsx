import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from "chart.js";

import { Line } from "react-chartjs-2";
import { useMemo } from "react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

type Props = {
  currentPrice: number;
};

function PriceHistoryChart({ currentPrice }: Props) {
  // Generate mock price data for the last 30 days
  const priceHistory = useMemo(() => {
    const prices = [];
    const dates = [];

    // Start with a base price slightly higher than current
    let basePrice = currentPrice * (1 + Math.random() * 0.3); // 0-30% higher

    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      dates.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));

      // Add some random fluctuation (-5% to +5%)
      const fluctuation = (Math.random() - 0.5) * 0.1;
      basePrice = basePrice * (1 + fluctuation);

      // Ensure price doesn't go below 80% of current price
      basePrice = Math.max(basePrice, currentPrice * 0.8);

      prices.push(Math.round(basePrice));
    }

    // Make sure the last price is the current price
    prices[29] = currentPrice;

    return { prices, dates };
  }, [currentPrice]);

  const data = useMemo(() => ({
    labels: priceHistory.dates,
    datasets: [
      {
        label: 'Price (₹)',
        data: priceHistory.prices,
        borderColor: '#f9d679',
        backgroundColor: 'rgba(249, 214, 121, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointBackgroundColor: '#f9d679',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      }
    ]
  }), [priceHistory]);

  const options = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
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
          title: (context: any) => `Day ${context[0].dataIndex + 1}`,
          label: (context: any) => `₹${context.parsed.y.toLocaleString()}`
        }
      }
    },
    scales: {
      x: {
        display: false,
        grid: {
          display: false
        }
      },
      y: {
        display: false,
        grid: {
          display: false
        }
      }
    },
    elements: {
      point: {
        hoverBorderWidth: 3
      }
    },
    interaction: {
      intersect: false,
      mode: 'index' as const
    }
  }), []);

  return (
    <div style={{ width: '100%', height: '80px', marginTop: '8px' }}>
      <div style={{ fontSize: '0.7rem', color: '#c8b69a', marginBottom: '4px', textAlign: 'center' }}>
        Price trend (30 days)
      </div>
      <Line data={data} options={options} />
    </div>
  );
}

export default PriceHistoryChart;