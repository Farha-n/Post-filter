export default function StatCard({ icon, label, value }) {
  return (
    <div className="panel stat-card">
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        {icon}
        {label}
      </span>
      <strong>{value}</strong>
    </div>
  );
}

