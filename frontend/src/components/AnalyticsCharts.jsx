
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6"];

function AnalyticsCharts({ analytics }) {
  const modelData = [
    {
      name: "Autoencoder",
      value: analytics.model_usage.autoencoder,
    },
    {
      name: "PatchCore",
      value: analytics.model_usage.patchcore,
    },
  ];

  const resultData = [
    {
      name: "Normal",
      count: analytics.normal_bottles,
    },
    {
      name: "Defective",
      count: analytics.defective_bottles,
    },
  ];

  const totalModelUsage = modelData.reduce(
    (total, item) => total + item.value,
    0
  );

  return (
    <div className="charts-grid">

      {/* Model Usage Chart */}
      <div className="chart-card">
        <div className="chart-heading">
          <h3>Model Usage</h3>
          <p>Inspections performed by each model</p>
        </div>

        {totalModelUsage > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={modelData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={4}
              >
                {modelData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend verticalAlign="bottom" />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-chart">
            No model usage data available yet.
          </div>
        )}
      </div>

      {/* Inspection Results Chart */}
      <div className="chart-card">
        <div className="chart-heading">
          <h3>Inspection Results</h3>
          <p>Normal vs defective bottles</p>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={resultData}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />

            <Bar
              dataKey="count"
              name="Bottles"
              radius={[6, 6, 0, 0]}
              fill="#3b82f6"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default AnalyticsCharts;
