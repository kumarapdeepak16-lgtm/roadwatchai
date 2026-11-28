import React, { useState, useEffect } from "react";
import { GovernmentAnalytics, RoadComplaint, ComplaintStatus } from "../types";
import { 
  Building2, HardHat, FileText, Clock, CheckCircle2, AlertTriangle, 
  MapPin, ShieldAlert, TrendingUp, Filter, UserCheck, Mail, Send, Eye, RefreshCw,
  Lock, Shield, Key, LogOut
} from "lucide-react";

interface GovernmentDashboardProps {
  isAdmin?: boolean;
  onAuthChange?: (isAdmin: boolean) => void;
}

export const GovernmentDashboard: React.FC<GovernmentDashboardProps> = ({
  isAdmin: propIsAdmin,
  onAuthChange,
}) => {
  const [analytics, setAnalytics] = useState<GovernmentAnalytics | null>(null);
  const [complaints, setComplaints] = useState<RoadComplaint[]>([]);
  const [emailLogs, setEmailLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");

  // Admin Authentication State
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem("roadwatch_admin_auth") === "true";
  });
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    if (propIsAdmin !== undefined) {
      setIsAdmin(propIsAdmin);
    }
  }, [propIsAdmin]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const normalizedEmail = adminEmail.trim().toLowerCase();
    if (
      normalizedEmail === "kumarapdeepak16@gmail.com" &&
      (adminPassword === "roadgovt2000" || adminPassword === "Deepak2006@#24")
    ) {
      setIsAdmin(true);
      sessionStorage.setItem("roadwatch_admin_auth", "true");
      sessionStorage.setItem("roadwatch_admin_email", normalizedEmail);
      if (onAuthChange) onAuthChange(true);
      window.dispatchEvent(new Event("storage"));
    } else {
      setLoginError("Access Denied: Invalid admin email or password.");
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem("roadwatch_admin_auth");
    sessionStorage.removeItem("roadwatch_admin_email");
    if (onAuthChange) onAuthChange(false);
    window.dispatchEvent(new Event("storage"));
    setAdminEmail("");
    setAdminPassword("");
  };

  // Officer Action Modal State
  const [actionComplaint, setActionComplaint] = useState<RoadComplaint | null>(null);
  const [newStatus, setNewStatus] = useState<ComplaintStatus>("Assigned");
  const [officerName, setOfficerName] = useState("Chief Eng. R. K. Gupta");
  const [officerNotes, setOfficerNotes] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, complaintsRes, emailRes] = await Promise.all([
        fetch("/api/government/analytics"),
        fetch("/api/complaints"),
        fetch("/api/email-logs")
      ]);

      const analyticsData = await analyticsRes.json();
      const complaintsData = await complaintsRes.json();
      const emailData = await emailRes.json();

      if (analyticsData.success) setAnalytics(analyticsData.analytics);
      if (complaintsData.success) setComplaints(complaintsData.ledger);
      if (emailData.success) setEmailLogs(emailData.emails);
    } catch (err) {
      console.error("Error fetching government analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdateComplaintStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionComplaint) return;

    setIsUpdating(true);
    try {
      const res = await fetch(`/api/complaints/${actionComplaint.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus,
          auditNotes: officerNotes || `Updated status to ${newStatus} by ${officerName}`,
          assignedOfficer: officerName,
          userRole: "Government Officer"
        })
      });

      const data = await res.json();
      if (data.success) {
        setActionComplaint(null);
        setOfficerNotes("");
        fetchData();
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const filteredComplaints = complaints.filter(c => {
    const matchesDistrict = selectedDistrict === "All" || c.district === selectedDistrict;
    const matchesStatus = selectedStatus === "All" || c.status === selectedStatus;
    return matchesDistrict && matchesStatus;
  });

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto my-8 bg-slate-900 text-white border-2 border-slate-800 shadow-2xl overflow-hidden">
        <div className="bg-slate-950 p-6 border-b border-slate-800 text-center space-y-3">
          <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-7 h-7 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-widest text-white">
              2. Government Dashboard
            </h2>
            <p className="text-xs text-emerald-400 font-mono font-bold mt-1">
              ADMINISTRATOR AUTHENTICATION REQUIRED
            </p>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Access to the Government Governance Portal & Officer Control Dashboard is restricted to authorized admin personnel only.
          </p>
        </div>

        <form onSubmit={handleAdminLogin} className="p-6 space-y-4 bg-slate-900">
          {loginError && (
            <div className="p-3 bg-red-950/80 border border-red-500/50 text-red-200 text-xs font-mono rounded flex items-center gap-2">
              <Shield className="w-4 h-4 text-red-400 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <div>
            <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1 font-mono">
              Admin Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                placeholder="admin@authority.gov"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1 font-mono">
              Admin Password
            </label>
            <div className="relative">
              <Key className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                required
                placeholder="••••••••••••"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2"
          >
            <UserCheck className="w-4 h-4" />
            Authenticate Admin Access
          </button>

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span>Govt Admin: <strong className="text-emerald-400">kumarapdeepak16@gmail.com</strong></span>
            <button
              type="button"
              onClick={() => {
                setAdminEmail("kumarapdeepak16@gmail.com");
                setAdminPassword("roadgovt2000");
              }}
              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono uppercase tracking-wider cursor-pointer transition-all border border-slate-700"
            >
              Fill Credentials
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (loading || !analytics) {
    return (
      <div className="p-12 text-center text-slate-500 font-mono text-xs uppercase flex flex-col items-center justify-center space-y-3">
        <RefreshCw className="w-6 h-6 animate-spin text-emerald-500" />
        <span>Loading Government Road Governance Analytics...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Admin Verification Bar */}
      <div className="bg-emerald-950 text-emerald-300 px-4 py-2 border border-emerald-500/40 flex items-center justify-between text-xs font-mono font-bold">
        <div className="flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-emerald-400" />
          <span>ADMIN VERIFIED: <strong>Government Officer (Active Session)</strong></span>
        </div>
        <button
          onClick={handleAdminLogout}
          className="flex items-center gap-1.5 px-3 py-1 bg-red-950 hover:bg-red-900 text-red-300 border border-red-500/40 text-[10px] uppercase font-bold tracking-wider transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout Admin</span>
        </button>
      </div>
      
      {/* SECTION 1: Key Performance Indicators (KPIs) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Roads</span>
            <span className="text-2xl font-black text-slate-900 font-mono">{analytics.totalRoads}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Monitored Networks</span>
          </div>
          <div className="w-10 h-10 bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Contractors</span>
            <span className="text-2xl font-black text-slate-900 font-mono">{analytics.totalContractors}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Empaneled Firms</span>
          </div>
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <HardHat className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Total Complaints</span>
            <span className="text-2xl font-black text-slate-900 font-mono">{analytics.totalComplaints}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Citizen Reports</span>
          </div>
          <div className="w-10 h-10 bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Pending / Active</span>
            <span className="text-2xl font-black text-amber-600 font-mono">{analytics.pendingComplaints + analytics.underVerificationComplaints}</span>
            <span className="text-[10px] text-slate-500 block mt-0.5">Action Needed</span>
          </div>
          <div className="w-10 h-10 bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between col-span-2 lg:col-span-1">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Resolved & Closed</span>
            <span className="text-2xl font-black text-emerald-600 font-mono">{analytics.resolvedComplaints + analytics.closedComplaints}</span>
            <span className="text-[10px] text-emerald-600 font-medium block mt-0.5">100% Quality Verified</span>
          </div>
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* SECTION 2: Analytics Grid - District & AI Damage Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* District-wise Complaints */}
        <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              District-Wise Complaint Distribution
            </h3>
            <span className="text-[10px] font-mono text-slate-400">Public Works Division</span>
          </div>

          <div className="space-y-3">
            {analytics.districtStats.map((d, i) => {
              const pct = analytics.totalComplaints > 0 ? Math.round((d.count / analytics.totalComplaints) * 100) : 0;
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">{d.district}</span>
                    <span className="font-mono text-slate-500">{d.count} Complaints ({d.resolved} Resolved)</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 flex overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-2 transition-all duration-500" 
                      style={{ width: `${pct}%` }} 
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AI Damage Statistics */}
        <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              AI Detected Damage Classification Breakdown
            </h3>
            <span className="text-[10px] font-mono text-emerald-600 font-bold">CNN Vision Classifier</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {analytics.aiDamageStats.map((item, idx) => (
              <div key={idx} className="p-3 bg-slate-50 border border-slate-200 space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">{item.type}</span>
                <div className="flex items-baseline justify-between">
                  <span className="text-xl font-black text-slate-900 font-mono">{item.count}</span>
                  <span className="text-[10px] font-mono font-bold text-amber-600">Severity: {item.avgSeverity}/10</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* SECTION 3: Interactive Heatmap Visualizer & Accident Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Road Damage Heat Map Visualizer */}
        <div className="lg:col-span-2 bg-slate-900 text-white border border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                Live Road Defect Spatial Heat Map
              </h3>
              <p className="text-[10px] text-slate-400 font-mono">GPS-mapped road hazard density visualizer</p>
            </div>
            <span className="px-2 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-500/40 text-[10px] font-mono uppercase font-bold">
              GPS Synchronized
            </span>
          </div>

          {/* Canvas Map Representation */}
          <div className="relative bg-slate-950 border border-slate-800 aspect-video rounded-none p-4 flex flex-col justify-between overflow-hidden">
            {/* Grid overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-30 pointer-events-none" />

            <div className="relative z-10 flex justify-between items-start text-[10px] font-mono text-slate-500 uppercase">
              <span>Metropolis Sector Grid 28.61° N, 77.20° E</span>
              <div className="flex items-center gap-3 bg-slate-900/90 px-2 py-1 border border-slate-800">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Severe (8-10)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-400" /> Moderate (5-7)</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-400" /> Resolved</span>
              </div>
            </div>

            {/* Hotspots */}
            <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 my-auto py-6">
              {analytics.heatMapPoints.map((pt, index) => {
                const color = pt.status === "Resolved" ? "bg-emerald-500 border-emerald-400 text-emerald-300" : pt.severity >= 8 ? "bg-red-500 border-red-400 text-red-200" : "bg-amber-500 border-amber-400 text-amber-200";
                return (
                  <div key={index} className="bg-slate-900/90 border border-slate-800 p-2.5 space-y-1 relative group hover:border-emerald-500/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className={`w-2 h-2 rounded-full ${color} animate-pulse`} />
                      <span className="text-[9px] font-mono text-slate-400">Score: {pt.severity}/10</span>
                    </div>
                    <p className="text-[11px] font-bold text-white truncate">{pt.roadName}</p>
                    <p className="text-[9px] font-mono text-slate-400 truncate">{pt.damageType} • {pt.lat.toFixed(3)}, {pt.lng.toFixed(3)}</p>
                  </div>
                );
              })}
            </div>

            <div className="relative z-10 flex justify-between items-center text-[10px] font-mono text-slate-400 border-t border-slate-800/80 pt-2">
              <span>Active Hotspots: {analytics.heatMapPoints.length}</span>
              <span>Updated Real-Time via Sensor Telemetry</span>
            </div>
          </div>
        </div>

        {/* Road Accident Analytics */}
        <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-600" />
              Accident Prevention & Risk Analytics
            </h3>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-red-50 border border-red-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-red-700 uppercase block">High-Risk Pothole Corridors</span>
                <span className="text-xs text-red-900 font-medium">Flagged for potential vehicle loss</span>
              </div>
              <span className="text-xl font-black text-red-700 font-mono">{analytics.accidentAnalytics.highRiskPotholeCorridors}</span>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">Hazard Sites Neutralized</span>
                <span className="text-xs text-emerald-900 font-medium">Repairs completed under warranty</span>
              </div>
              <span className="text-xl font-black text-emerald-700 font-mono">{analytics.accidentAnalytics.preventedHazardSites}</span>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-600 uppercase block">Estimated Accidents Avoided</span>
                <span className="text-xs text-slate-500 font-medium">AI Early Warning Index</span>
              </div>
              <span className="text-xl font-black text-slate-900 font-mono">~{analytics.accidentAnalytics.accidentsAvoidedEstimate}</span>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-800 uppercase block">Monsoon Waterlogging Risk</span>
                <span className="text-xs text-amber-900 font-medium">Rainwater puddle hazard index</span>
              </div>
              <span className="text-xs font-bold text-white bg-amber-600 px-2.5 py-1 uppercase">
                {analytics.accidentAnalytics.rainySeasonRiskLevel}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* SECTION 4: Contractor Performance & Warranty Compliance */}
      <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              Empaneled Contractor Performance & Warranty Compliance Audit
            </h3>
            <p className="text-[10px] text-slate-500">Auto-calculated compliance scores based on defect frequency and resolution timelines</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-2.5 px-3">Contractor Company & Name</th>
                <th className="py-2.5 px-3">Roads Managed</th>
                <th className="py-2.5 px-3">Complaints</th>
                <th className="py-2.5 px-3">Resolved</th>
                <th className="py-2.5 px-3">Warranty Violations</th>
                <th className="py-2.5 px-3">Avg Resolution</th>
                <th className="py-2.5 px-3 text-right">Compliance Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {analytics.contractorLeaderboard.map((c, i) => (
                <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-3">
                    <p className="font-bold text-slate-900">{c.contractorCompany}</p>
                    <p className="text-[10px] text-slate-500">Lead: {c.contractorName}</p>
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-700">{c.totalRoadsManaged} Roads</td>
                  <td className="py-3 px-3 font-mono text-slate-700">{c.totalComplaints}</td>
                  <td className="py-3 px-3 font-mono text-emerald-600 font-bold">{c.resolvedComplaints}</td>
                  <td className="py-3 px-3 font-mono">
                    {c.warrantyViolations > 0 ? (
                      <span className="text-red-600 font-bold bg-red-50 px-2 py-0.5 border border-red-200">
                        {c.warrantyViolations} Penalty Notice{c.warrantyViolations > 1 ? "s" : ""}
                      </span>
                    ) : (
                      <span className="text-slate-400">None</span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono text-slate-600">{c.avgResolutionDays} Days</td>
                  <td className="py-3 px-3 text-right font-mono font-black">
                    <span className={`px-2 py-1 text-xs ${
                      c.complianceRating >= 80 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                    }`}>
                      {c.complianceRating}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 5: Officer Action Workflow & Complaint Lifecycle Management */}
      <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-600" />
              Officer Complaint Action & Workflow Lifecycle
            </h3>
            <p className="text-[10px] text-slate-500">Review, verify, assign contractors, and resolve filed road defect complaints</p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2 py-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="bg-transparent text-xs text-slate-800 font-bold focus:outline-none cursor-pointer"
              >
                <option value="All">All Districts</option>
                <option value="North Central District">North Central District</option>
                <option value="Central District">Central District</option>
                <option value="Eastern District">Eastern District</option>
                <option value="Western District">Western District</option>
              </select>
            </div>

            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 px-2 py-1">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-transparent text-xs text-slate-800 font-bold focus:outline-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Under Verification">Under Verification</option>
                <option value="Assigned">Assigned</option>
                <option value="Notice Issued">Notice Issued</option>
                <option value="Repair Scheduled">Repair Scheduled</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Complaints Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-2.5 px-3">Ticket & Road Location</th>
                <th className="py-2.5 px-3">Citizen Reporter</th>
                <th className="py-2.5 px-3">AI Defect Diagnosis</th>
                <th className="py-2.5 px-3">Severity & Penalty</th>
                <th className="py-2.5 px-3">Current Status</th>
                <th className="py-2.5 px-3 text-right">Officer Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredComplaints.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-mono">
                    No complaints matching selected filter criteria.
                  </td>
                </tr>
              ) : (
                filteredComplaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-200 inline-block mb-1">
                        #{c.ticketNo}
                      </span>
                      <p className="font-bold text-slate-900">{c.roadName}</p>
                      <p className="text-[10px] text-slate-500">{c.roadLocation} • {c.district}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-slate-800">{c.citizenName}</p>
                      <p className="text-[10px] font-mono text-slate-500">{c.citizenPhone}</p>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block">{c.damageType}</span>
                      <span className="text-[10px] text-slate-500 font-mono">Confidence: {c.confidence}%</span>
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono font-bold px-2 py-0.5 text-xs ${
                          c.severityScore >= 8 ? "bg-red-100 text-red-800" : c.severityScore >= 5 ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-800"
                        }`}>
                          Score: {c.severityScore}/10
                        </span>
                      </div>
                      {c.contractorPenaltyTriggered && (
                        <span className="text-[10px] text-red-600 font-bold block mt-1">
                          Penalty: {c.penaltyAmountEstimated}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-1 text-[11px] font-bold uppercase font-mono ${
                        c.status === "Resolved" ? "bg-emerald-100 text-emerald-800" :
                        c.status === "Notice Issued" ? "bg-red-100 text-red-800" :
                        c.status === "Repair Scheduled" ? "bg-indigo-100 text-indigo-800" :
                        c.status === "Under Verification" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-800"
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => {
                          setActionComplaint(c);
                          setNewStatus(c.status);
                        }}
                        className="px-3 py-1.5 bg-slate-900 text-white hover:bg-emerald-600 text-xs font-bold uppercase transition-colors cursor-pointer inline-flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Manage
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 6: Automated Email Notification Logs */}
      <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Mail className="w-4 h-4 text-emerald-600" />
            Automated Email Notification Dispatch Logs
          </h3>
          <span className="text-[10px] font-mono text-slate-400">Auto Dispatched via SMTP Proxy</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50 border-y border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <th className="py-2.5 px-3">Recipient Role</th>
                <th className="py-2.5 px-3">Dispatch Channel</th>
                <th className="py-2.5 px-3">Subject Line</th>
                <th className="py-2.5 px-3">Dispatched Time</th>
                <th className="py-2.5 px-3 text-right">Delivery Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs font-mono">
              {emailLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-sans font-bold text-slate-900">{log.recipientRole}</td>
                  <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px]">
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-slate-600 border border-slate-200">
                      Encrypted Mail Gateway ({log.recipientRole})
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-800 font-sans">{log.subject}</td>
                  <td className="py-2.5 px-3 text-slate-500 text-[11px]">{new Date(log.dispatchedAt).toLocaleString()}</td>
                  <td className="py-2.5 px-3 text-right">
                    <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase border border-emerald-200">
                      {log.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* OFFICER ACTION MODAL */}
      {actionComplaint && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-300 w-full max-w-xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                  Update Governance Action — Ticket #{actionComplaint.ticketNo}
                </h3>
                <p className="text-xs text-slate-500">{actionComplaint.roadName}</p>
              </div>
              <button
                onClick={() => setActionComplaint(null)}
                className="text-slate-400 hover:text-slate-700 font-mono text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateComplaintStatus} className="space-y-4 text-xs">
              
              {/* Complaint Overview */}
              <div className="bg-slate-50 p-3 border border-slate-200 space-y-1 font-mono">
                <p><strong>Citizen:</strong> {actionComplaint.citizenName} ({actionComplaint.citizenPhone})</p>
                <p><strong>AI Diagnosis:</strong> {actionComplaint.damageType} (Severity {actionComplaint.severityScore}/10)</p>
                <p><strong>Contractor:</strong> {actionComplaint.contractorCompany}</p>
              </div>

              {/* Status Selector */}
              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                  New Complaint Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as ComplaintStatus)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 font-bold text-slate-800 focus:outline-none focus:border-emerald-500"
                >
                  <option value="Pending">Pending Review</option>
                  <option value="Under Verification">Under Verification</option>
                  <option value="Assigned">Assigned to Contractor</option>
                  <option value="Notice Issued">Notice Issued (Penalty Triggered)</option>
                  <option value="Repair Scheduled">Repair Scheduled</option>
                  <option value="Resolved">Resolved & Verified</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              {/* Officer Name */}
              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                  Responsible Officer Name
                </label>
                <input
                  type="text"
                  required
                  value={officerName}
                  onChange={(e) => setOfficerName(e.target.value)}
                  className="w-full py-2 px-3 bg-slate-50 border border-slate-200 font-medium text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Audit Notes */}
              <div>
                <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1">
                  Officer Directive / Action Notes
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Dispatched site inspection team. Directed contractor Apex Infra to seal pothole within 48h."
                  value={officerNotes}
                  onChange={(e) => setOfficerNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActionComplaint(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 font-bold uppercase hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-6 py-2 bg-emerald-600 text-white font-bold uppercase hover:bg-emerald-700 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Save Action
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
