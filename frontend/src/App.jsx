import { useState } from "react";
import AuthPanel from "./components/AuthPanel";
import ServiceCard from "./components/ServiceCard";
import "./App.css";

const services = [
  {
    title: "Products",
    endpoint: "/api/products",
    seedEndpoint: "/api/products/seed",
  },
  { title: "Users", endpoint: "/api/users", seedEndpoint: "/api/users/seed" },
  {
    title: "Orders",
    endpoint: "/api/orders",
    seedEndpoint: "/api/orders/seed",
  },
  {
    title: "Inventory (p1)",
    endpoint: "/api/inventory/p1",
    seedEndpoint: "/api/inventory/seed",
  },
  {
    title: "Notifications",
    endpoint: "/api/notifications",
    seedEndpoint: "/api/notifications/seed",
  },
  {
    title: "Payments",
    endpoint: "/api/payments",
    seedEndpoint: "/api/payments/seed",
  },
];

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));

  const handleLogin = (newToken, newRole) => {
    localStorage.setItem("token", newToken);
    localStorage.setItem("role", newRole);
    setToken(newToken);
    setRole(newRole);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setToken(null);
    setRole(null);
  };

  const seedAll = async () => {
    if (!window.confirm("This will seed data into all services. Continue?"))
      return;
    for (const service of services) {
      try {
        const headers = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;
        await fetch(service.seedEndpoint, { method: "POST", headers });
      } catch (e) {
        console.error(`Failed to seed ${service.title}:`, e);
      }
    }
    alert("All services seeded!");
    // Force refresh? The cards will be re-fetched when they remount, but a simple page reload would work.
    window.location.reload();
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Microservices Cache Monitor</h1>
        <p>
          Observe <strong>X-Cache-Status</strong> per service. Timestamps freeze
          on cache HIT.
        </p>
        <AuthPanel
          token={token}
          role={role}
          onLogin={handleLogin}
          onLogout={handleLogout}
        />
        <button className="seed-all-btn" onClick={seedAll}>
          Seed All Services
        </button>
      </header>

      <div className="grid">
        {services.map((svc) => (
          <ServiceCard
            key={svc.endpoint}
            title={svc.title}
            endpoint={svc.endpoint}
            seedEndpoint={svc.seedEndpoint}
            token={token}
          />
        ))}
      </div>
    </div>
  );
}

export default App;
