import { useEffect, useState } from "react";

export default function ServiceCard({
  title,
  endpoint,
  fields,
  token,
  seedEndpoint,
  onSeedSuccess,
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cacheStatus, setCacheStatus] = useState("");

  const fetchData = async (bypass = false) => {
    setLoading(true);
    try {
      const headers = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const url = bypass ? `${endpoint}?nocache=1` : endpoint;
      const res = await fetch(url, { headers });
      const json = await res.json();
      setData(json);
      setCacheStatus(res.headers.get("X-Cache-Status") || "");
    } catch (err) {
      console.error(err);
      setData({ error: "Failed to fetch" });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [endpoint, token]);

  const handleSeed = async () => {
    try {
      const headers = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;
      // For inventory, we assume a separate seed route; if not, adjust
      const url = seedEndpoint || endpoint + "/seed"; // default: endpoint/seed
      const res = await fetch(url, { method: "POST", headers });
      if (res.ok) {
        alert(`${title} seeded successfully`);
        fetchData();
        if (onSeedSuccess) onSeedSuccess();
      } else {
        alert("Seeding failed");
      }
    } catch (err) {
      alert("Network error while seeding");
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3>{title}</h3>
        <span className={`cache-badge ${cacheStatus?.toLowerCase()}`}>
          {cacheStatus || "..."}
        </span>
      </div>
      <div className="card-body">
        {loading ? (
          <div className="loader"></div>
        ) : (
          <pre className="data-display">{JSON.stringify(data, null, 2)}</pre>
        )}
      </div>
      <div className="card-footer">
        <button onClick={() => fetchData(false)}>Normal Request</button>
        <button onClick={() => fetchData(true)}>Bypass Cache</button>
        <button onClick={handleSeed} className="seed-btn">
          Seed
        </button>
      </div>
    </div>
  );
}
