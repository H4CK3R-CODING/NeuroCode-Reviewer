import { useState, useEffect } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from "recharts";
import useAuth from "../hooks/useAuth";

const BASE = import.meta.env.VITE_API_URL;

const MODE_COLORS = {
  review:  "#6c5ce7",
  explain: "#f5b74f",
  fix:     "#42ba96",
  convert: "#63b3ed",
};

// Stat card component
function StatCard({ label, value, icon, color }) {
  return (
    <div
      className="bg-[var(--bg-secondary)] border border-white/[0.07] border-t-[3px] rounded-xl p-5 flex items-center gap-4 transition-shadow duration-200 hover:shadow-[0_4px_20px_rgba(0,0,0,0.25)]"
      style={{ borderTopColor: color }}
    >
      <span className="text-[1.8rem] opacity-85">{icon}</span>
      <div>
        <p className="text-[1.5rem] font-bold m-0 mb-0.5 capitalize" style={{ color }}>{value}</p>
        <p className="text-[0.78rem] text-[var(--text-tertiary)] m-0 font-medium">{label}</p>
      </div>
    </div>
  );
}

// Custom bar tooltip
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[var(--bg-tertiary)] border border-white/10 rounded-lg px-3 py-2 text-[0.8rem]">
      <p className="text-[var(--text-tertiary)] m-0 mb-0.5">{label}</p>
      <p className="text-[var(--accent-primary)] font-bold m-0">{payload[0].value} reviews</p>
    </div>
  );
};

export default function Analytics() {
  const { token } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const res = await axios.get(`${BASE}/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setData(res.data);
      } catch {
        setError("Failed to load analytics. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [token]);

  if (loading) return (
    <div className="flex items-center gap-3 justify-center min-h-[calc(100vh-60px)] text-[var(--text-secondary)] text-[0.9rem]">
      <div className="w-[22px] h-[22px] border-2 border-purple-600/20 border-t-[var(--accent-primary)] rounded-full animate-spin" />
      <span>Loading your analytics…</span>
    </div>
  );

  if (error) return (
    <div className="max-w-[600px] mx-auto mt-16 bg-red-500/[0.08] border border-red-500/20 text-[#f08090] rounded-[10px] px-5 py-4 text-[0.875rem]">
      ⚠️ {error}
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto px-6 pt-8 pb-16 min-h-[calc(100vh-60px)] max-sm:px-4 max-sm:pt-5 max-sm:pb-12">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-[1.8rem] font-bold text-[var(--text-primary)] m-0 mb-1">Analytics Dashboard</h1>
        <p className="text-[var(--text-tertiary)] text-[0.9rem] m-0">Your AI code review usage at a glance</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4 mb-6 max-[900px]:grid-cols-2 max-sm:grid-cols-1">
        <StatCard label="Total Reviews"  value={data.totalReviews}           icon="📊" color="#6c5ce7" />
        <StatCard label="Top Mode"       value={data.topMode || "—"}         icon="🏆" color="#f5b74f" />
        <StatCard label="Top Language"   value={data.topLanguage || "—"}     icon="💻" color="#42ba96" />
        <StatCard label="Avg / Day (7d)" value={`${data.avgPerDay} reviews`} icon="📈" color="#63b3ed" />
      </div>

      {/* Charts grid */}
      <div className="grid grid-cols-2 gap-5 max-[900px]:grid-cols-1">

        {/* Reviews over last 7 days */}
        <div className="bg-[var(--bg-secondary)] border border-white/[0.07] rounded-xl p-[1.4rem]">
          <h3 className="text-[0.9rem] font-semibold text-[var(--text-primary)] m-0 mb-5">Reviews — Last 7 Days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={data.last7Days} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="label" tick={{ fill: "#6e768f", fontSize: 11 }} />
              <YAxis tick={{ fill: "#6e768f", fontSize: 11 }} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#6c5ce7"
                strokeWidth={2.5}
                dot={{ fill: "#6c5ce7", r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Reviews by mode */}
        <div className="bg-[var(--bg-secondary)] border border-white/[0.07] rounded-xl p-[1.4rem]">
          <h3 className="text-[0.9rem] font-semibold text-[var(--text-primary)] m-0 mb-5">Reviews by Mode</h3>
          {data.byMode.length === 0 ? (
            <p className="text-[var(--text-tertiary)] text-[0.85rem] text-center py-12 m-0">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.byMode} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" tick={{ fill: "#6e768f", fontSize: 11 }} />
                <YAxis tick={{ fill: "#6e768f", fontSize: 11 }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {data.byMode.map((entry) => (
                    <rect key={entry.name} fill={MODE_COLORS[entry.name] || "#6c5ce7"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Reviews by language */}
        <div className="bg-[var(--bg-secondary)] border border-white/[0.07] rounded-xl p-[1.4rem]">
          <h3 className="text-[0.9rem] font-semibold text-[var(--text-primary)] m-0 mb-5">Reviews by Language</h3>
          {data.byLanguage.length === 0 ? (
            <p className="text-[var(--text-tertiary)] text-[0.85rem] text-center py-12 m-0">No data yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.byLanguage} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="name" tick={{ fill: "#6e768f", fontSize: 11 }} />
                <YAxis tick={{ fill: "#6e768f", fontSize: 11 }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} fill="#42ba96" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent activity */}
        <div className="bg-[var(--bg-secondary)] border border-white/[0.07] rounded-xl p-[1.4rem]">
          <h3 className="text-[0.9rem] font-semibold text-[var(--text-primary)] m-0 mb-5">Recent Activity</h3>
          {data.recentReviews.length === 0 ? (
            <p className="text-[var(--text-tertiary)] text-[0.85rem] text-center py-12 m-0">No reviews yet</p>
          ) : (
            <div className="flex flex-col gap-2.5">
              {data.recentReviews.map((r) => (
                <div
                  key={r._id}
                  className="flex items-center gap-3 px-3 py-[0.55rem] bg-white/[0.03] rounded-lg border border-white/[0.05]"
                >
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[0.75rem] font-semibold capitalize"
                    style={{
                      background: `${MODE_COLORS[r.mode]}22`,
                      color: MODE_COLORS[r.mode],
                    }}
                  >
                    {r.mode}
                  </span>
                  <span className="text-[var(--text-secondary)] text-[0.8rem] flex-1">{r.language}</span>
                  <span className="text-[var(--text-tertiary)] text-[0.75rem]">
                    {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}