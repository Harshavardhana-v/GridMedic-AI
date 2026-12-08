
import { NavLink } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  Zap,
  BrainCircuit,
  FileText,
  Settings,
  ShieldCheck
} from "lucide-react";

const navigation = [
  { label: "Overview", path: "/", icon: LayoutDashboard },
  { label: "Charging Stations", path: "/stations", icon: Zap },
  { label: "AI Diagnostics", path: "/diagnostics", icon: BrainCircuit },
  { label: "Reports", path: "/reports", icon: FileText }
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Activity size={24} />
        </div>

        <div>
          <h2>GridMedic</h2>
          <span>INTELLIGENT MONITORING</span>
        </div>
      </div>

      <div className="nav-section">
        <p className="nav-heading">WORKSPACE</p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `nav-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="sidebar-bottom">
        <div className="security-card">
          <ShieldCheck size={20} />
          <div>
            <strong>AI System Active</strong>
            <span>Monitoring enabled</span>
          </div>
        </div>

        <div className="nav-item">
          <Settings size={19} />
          <span>Settings</span>
        </div>

        <div className="profile">
          <div className="avatar">GM</div>
          <div>
            <strong>GridMedic Admin</strong>
            <span>Network Operator</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
