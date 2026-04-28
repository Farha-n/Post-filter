"use client";

import { useState } from "react";

const categories = ["", "road", "bridge", "highway", "railway", "dam", "port", "airport"];

export default function FilterBar({ filters, onSubmit, onIngest, ingesting }) {
  const [form, setForm] = useState(filters);

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(form);
  }

  return (
    <form className="panel filter-bar" onSubmit={handleSubmit}>
      <input
        className="filter-input"
        placeholder="Search by caption, city, or region"
        value={form.q}
        onChange={(event) => updateField("q", event.target.value)}
      />
      <select
        className="filter-select"
        value={form.infrastructureType}
        onChange={(event) => updateField("infrastructureType", event.target.value)}
      >
        {categories.map((category) => (
          <option key={category || "all"} value={category}>
            {category ? category : "All categories"}
          </option>
        ))}
      </select>
      <input
        className="filter-input"
        placeholder="Country"
        value={form.country}
        onChange={(event) => updateField("country", event.target.value)}
      />
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="filter-button" type="submit">
          Apply filters
        </button>
        <button
          className="filter-button"
          type="button"
          onClick={onIngest}
          disabled={ingesting}
          style={{ background: "linear-gradient(135deg, var(--accent-2), #a55d10)" }}
        >
          {ingesting ? "Syncing..." : "Sync public sources"}
        </button>
      </div>
    </form>
  );
}
