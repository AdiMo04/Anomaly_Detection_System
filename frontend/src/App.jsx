
import { useEffect, useState } from "react";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import AnalyticsCharts from "./components/AnalyticsCharts";
import InspectionPanel from "./components/InspectionPanel";
import InspectionHistory from "./components/InspectionHistory";

import api from "./services/api";
import "./App.css";

function App() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");

  // useEffect(() => {
  //   const fetchAnalytics = async () => {
  //     try {
  //       const response = await api.get("/analytics");
  //       setAnalytics(response.data);
  //     } catch (err) {
  //       console.error("Analytics API error:", err);
  //       setError("Unable to load inspection analytics.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchAnalytics();
  // }, []);



  const fetchAnalytics = async () => {
    try {
      const response = await api.get("/analytics");
      setAnalytics(response.data);
      setError("");
    } catch (err) {
      console.error("Analytics API error:", err);
      setError("Unable to load inspection analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);


  const stats = analytics
    ? [
        {
          title: "Total Inspections",
          value: analytics.total_inspections,
          icon: Activity,
          color: "blue",
        },
        {
          title: "Normal Bottles",
          value: analytics.normal_bottles,
          icon: CheckCircle2,
          color: "green",
        },
        {
          title: "Defective Bottles",
          value: analytics.defective_bottles,
          icon: AlertTriangle,
          color: "red",
        },
        {
          title: "Defect Percentage",
          value: `${analytics.defect_percentage}%`,
          icon: TrendingUp,
          color: "orange",
        },
      ]
    : [];

  return (
    <div className="app-layout">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="main-content">
        <Header />

        <section className="dashboard-content">
          {activePage === "Dashboard" && (
            <>
              <div className="dashboard-heading">
                <h2>Overview</h2>
                <p>Real-time quality inspection statistics</p>
              </div>

              {loading && <p>Loading analytics...</p>}
              {error && <p className="error-message">{error}</p>}

              {analytics && (
                <>
                  <div className="stats-grid">
                    {stats.map((stat) => {
                      const Icon = stat.icon;

                      return (
                        <div className="stat-card" key={stat.title}>
                          <div className={`stat-icon ${stat.color}`}>
                            <Icon size={22} />
                          </div>

                          <div className="stat-info">
                            <p>{stat.title}</p>
                            <h3>{stat.value}</h3>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </>
              )}
            </>
          )}

          {activePage === "New Inspection" && (
            <InspectionPanel onInspectionComplete={fetchAnalytics} />
          )}

          {activePage === "Inspection History" && (
            <InspectionHistory />
          )}

          {activePage === "Analytics" && (
            <section className="analytics-page">
              <div className="dashboard-heading">
                <h2>Analytics</h2>
                <p>Model usage and quality inspection performance.</p>
              </div>

              {loading && <p>Loading analytics...</p>}

              {error && <p className="error-message">{error}</p>}

              {analytics && (
                <>
                  <AnalyticsCharts analytics={analytics} />
                </>
              )}

            </section>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
