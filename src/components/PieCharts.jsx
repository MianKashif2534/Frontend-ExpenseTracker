import { Pie } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, Title } from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend, Title);

export const PieCharts = ({ data }) => {
  const categoryTotals = data.reduce((acc, item) => {
    const category = item.category || "Unknown";
    acc[category] = (acc[category] || 0) + item.amount;
    return acc;
  }, {});

  const sortedData = Object.entries(categoryTotals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const total = sortedData.reduce((sum, item) => sum + item.amount, 0);

  const dataWithPercentages = sortedData.map((item) => ({
    ...item,
    percentage: total > 0 ? ((item.amount / total) * 100).toFixed(1) : 0,
  }));

  const colors = [
    "rgba(255, 99, 132, 0.8)",
    "rgba(54, 162, 235, 0.8)",
    "rgba(255, 206, 86, 0.8)",
    "rgba(75, 192, 192, 0.8)",
    "rgba(153, 102, 255, 0.8)",
    "rgba(255, 159, 64, 0.8)",
    "rgba(199, 199, 199, 0.8)",
    "rgba(83, 102, 255, 0.8)",
    "rgba(255, 99, 255, 0.8)",
    "rgba(99, 255, 132, 0.8)",
  ];

  const chartData = {
    labels: dataWithPercentages.map(
      (item) => `${item.category} (${item.percentage}%)`
    ),
    datasets: [
      {
        label: "Amount (Rs.)",
        data: dataWithPercentages.map((item) => item.amount),
        backgroundColor: colors.slice(0, dataWithPercentages.length),
        borderColor: colors,
        borderWidth: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "right",
        labels: {
          padding: 15,
          font: {
            size: 12,
          },
        },
      },
      title: {
        display: true,
        text: "Expenses by Category",
        font: {
          size: 18,
          weight: "bold",
        },
        padding: {
          top: 10,
          bottom: 20,
        },
      },
    },
  };

  if (sortedData.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
        <p>No expense data available for chart</p>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", gap: "30px", flexWrap: "wrap" }}>
        <div style={{ flex: "1", minWidth: "300px", maxWidth: "500px" }}>
          <div style={{ height: "400px" }}>
            <Pie data={chartData} options={options} />
          </div>
        </div>

        <div style={{ flex: "1", minWidth: "250px" }}>
          <h3 style={{ marginBottom: "20px", color: "#333", fontSize: "18px" }}>
            Analytics Summary
          </h3>

          <div style={{ marginBottom: "25px" }}>
            <div
              style={{
                background: "#f8f9fa",
                padding: "15px",
                borderRadius: "8px",
                marginBottom: "10px",
              }}
            >
              <div
                style={{ fontSize: "14px", color: "#666", marginBottom: "5px" }}
              >
                Total Expenses
              </div>
              <div
                style={{
                  fontSize: "24px",
                  fontWeight: "bold",
                  color: "#667eea",
                }}
              >
                Rs. {total}
              </div>
            </div>

            <div
              style={{
                background: "#f8f9fa",
                padding: "15px",
                borderRadius: "8px",
                marginBottom: "10px",
              }}
            >
              <div
                style={{ fontSize: "14px", color: "#666", marginBottom: "5px" }}
              >
                Total Categories
              </div>
              <div
                style={{
                  fontSize: "24px",
                  fontWeight: "bold",
                  color: "#667eea",
                }}
              >
                {sortedData.length}
              </div>
            </div>
          </div>

          <div style={{ marginTop: "20px" }}>
            <h4
              style={{
                marginBottom: "15px",
                color: "#333",
                fontSize: "16px",
                fontWeight: "600",
              }}
            >
              All Categories
            </h4>
            <div style={{ maxHeight: "200px", overflowY: "auto" }}>
              {dataWithPercentages.map((item, index) => (
                <div
                  key={item.category}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "8px 0",
                    borderBottom: "1px solid #f0f0f0",
                    fontSize: "14px",
                  }}
                >
                  <span style={{ color: "#555" }}>
                    <span
                      style={{
                        display: "inline-block",
                        width: "12px",
                        height: "12px",
                        borderRadius: "50%",
                        background: colors[index] || "#ccc",
                        marginRight: "8px",
                      }}
                    ></span>
                    {item.category}
                  </span>
                  <span style={{ fontWeight: "600", color: "#333" }}>
                    Rs. {item.amount}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
