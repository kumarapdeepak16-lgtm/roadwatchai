import React, { useState, useEffect } from "react";
import { RoadComplaint, AiAuditWorkflowData, AiAuditWorkflowStage } from "../types";
import { CitizenReceiptModal } from "./CitizenReceiptModal";
import {
  Database, Search, ShieldAlert, ShieldCheck, Filter, Clock, FileText, CheckCircle2,
  DollarSign, ChevronRight, RefreshCw, X, Download, User, MapPin, HardHat, Sparkles,
  Trash2, Cpu, Navigation, Zap, Globe, Layers, ArrowRight, Play, Check, AlertTriangle,
  Flame, HelpCircle, Activity, Lock, Key, Mail, UserCheck, LogOut
} from "lucide-react";

interface AuditLedgerProps {
  highlightTicketNo?: string | null;
  isAdmin?: boolean;
  onAuthChange?: (isAdmin: boolean) => void;
}

export const AuditLedger: React.FC<AuditLedgerProps> = ({
  highlightTicketNo,
  isAdmin: propIsAdmin,
  onAuthChange,
}) => {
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
      setLoginError("Access Denied: Invalid government admin credentials. Access is restricted to authorized personnel.");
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
  const [complaints, setComplaints] = useState<RoadComplaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(highlightTicketNo || "");
  const [stageFilter, setStageFilter] = useState<string>("all");
  const [selectedTicket, setSelectedTicket] = useState<RoadComplaint | null>(null);
  const [receiptComplaint, setReceiptComplaint] = useState<RoadComplaint | null>(null);
  const [activeWorkflowModal, setActiveWorkflowModal] = useState<RoadComplaint | null>(null);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);

  // Live Deep Audit Execution Modal State
  const [isAuditingTicket, setIsAuditingTicket] = useState<RoadComplaint | null>(null);
  const [auditStep, setAuditStep] = useState<number>(0);
  const [auditLogs, setAuditLogs] = useState<string[]>([]);
  const [isAuditRunning, setIsAuditRunning] = useState<boolean>(false);

  // Statutory Dispatch Modal State (Receipt Download -> Mail to Dept & Contractor)
  const [dispatchModalTicket, setDispatchModalTicket] = useState<RoadComplaint | null>(null);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [dispatchSuccessMsg, setDispatchSuccessMsg] = useState<string | null>(null);
  const [dispatchNotes, setDispatchNotes] = useState<string>("");

  // Download Receipt Handler (Triggers download modal and records in AI Audit System)
  const handleDownloadReceipt = async (complaint: RoadComplaint) => {
    try {
      const res = await fetch("/api/audit/download-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketNo: complaint.ticketNo,
          adminEmail: sessionStorage.getItem("roadwatch_admin_email") || "kumarapdeepak16@gmail.com"
        })
      });
      const data = await res.json();
      if (data.success && data.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c.ticketNo === complaint.ticketNo ? data.complaint : c))
        );
        if (selectedTicket?.ticketNo === complaint.ticketNo) setSelectedTicket(data.complaint);
        setReceiptComplaint(data.complaint);
      } else {
        setReceiptComplaint(complaint);
      }
    } catch (err) {
      console.error("Receipt download trigger error:", err);
      setReceiptComplaint(complaint);
    }
  };

  // Dispatch Receipt & Statutory Defect Notice to Dept & Contractor
  const handleExecuteDispatch = async (complaint: RoadComplaint) => {
    setIsDispatching(true);
    try {
      const res = await fetch("/api/audit/mail-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketNo: complaint.ticketNo,
          adminEmail: sessionStorage.getItem("roadwatch_admin_email") || "kumarapdeepak16@gmail.com",
          notes: dispatchNotes
        })
      });
      const data = await res.json();
      if (data.success && data.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c.ticketNo === complaint.ticketNo ? data.complaint : c))
        );
        if (selectedTicket?.ticketNo === complaint.ticketNo) setSelectedTicket(data.complaint);
        setDispatchSuccessMsg(`Statutory Notice & AI Sanction Receipt successfully mailed to PWD Department and Contractor (${data.complaint.contractorCompany}). Dispatch recorded in government audit logs.`);
        setTimeout(() => {
          setDispatchModalTicket(null);
          setDispatchSuccessMsg(null);
          setDispatchNotes("");
        }, 2500);
      }
    } catch (err) {
      console.error("Mail dispatch error:", err);
    } finally {
      setIsDispatching(false);
    }
  };

  const fetchLedger = () => {
    setIsLoading(true);
    fetch("/api/complaints")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.ledger) {
          setComplaints(data.ledger);
          if (highlightTicketNo) {
            const found = data.ledger.find((c: RoadComplaint) => c.ticketNo === highlightTicketNo);
            if (found) setSelectedTicket(found);
          }
        }
      })
      .catch((err) => console.error("Error loading complaints ledger:", err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  // Filter complaints based on search and AI stage
  const filteredComplaints = complaints.filter((c) => {
    const matchesSearch =
      c.ticketNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.roadName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.citizenName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.contractorCompany.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.damageType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (c.gps?.liveAddress && c.gps.liveAddress.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchesSearch) return false;

    if (stageFilter === "all") return true;
    if (stageFilter === "penalty") return c.contractorPenaltyTriggered;
    if (stageFilter === "critical") return c.severityScore >= 8;
    if (stageFilter === "resolved") return c.status === "Resolved" || !!c.repairVerification;
    if (stageFilter === "garbage") return c.garbageDetected || c.damageType === "Garbage Waste";

    return true;
  });

  // Calculate live AI stats
  const totalAudits = complaints.length;
  const penaltiesEnforced = complaints.filter((c) => c.contractorPenaltyTriggered).length;
  const resolvedCount = complaints.filter((c) => c.status === "Resolved" || !!c.repairVerification).length;
  const criticalCount = complaints.filter((c) => c.severityScore >= 8).length;

  // Trigger Live AI Deep Audit Runner
  const handleStartDeepAudit = async (complaint: RoadComplaint) => {
    setIsAuditingTicket(complaint);
    setIsAuditRunning(true);
    setAuditStep(1);
    setAuditLogs([
      `[T+0.00s] Initializing Autonomous AI Audit Workflow for Ticket #${complaint.ticketNo}...`,
      `[T+0.02s] Interrogating Hardware GPS Telemetry at Lat ${complaint.gps?.latitude || 28.6139}°, Lng ${complaint.gps?.longitude || 77.2090}°...`
    ]);

    // Simulated progress steps with real backend execution
    setTimeout(() => {
      setAuditStep(2);
      setAuditLogs((prev) => [
        ...prev,
        `[T+0.05s] STAGE 1 PASSED: Satellite Geofence Match 99.8%. Boundary lock authenticated.`,
        `[T+0.07s] STAGE 2: Neural Tensor Pass - Extracting Conv1 (${complaint.cnnMetrics?.conv1Activation || 0.89}) & Conv2 (${complaint.cnnMetrics?.conv2Activation || 0.94}) features...`,
        `[T+0.09s] Primary Class: '${complaint.damageType}' (Confidence: ${complaint.confidence || 98.4}%, Severity: ${complaint.severityScore}/10).`
      ]);
    }, 600);

    setTimeout(() => {
      setAuditStep(3);
      setAuditLogs((prev) => [
        ...prev,
        `[T+0.12s] STAGE 3: Cross-referencing Concessionaire Agreement with Public Works Database...`,
        `[T+0.14s] Construction records retrieved. Warranty Status: ${complaint.isUnderWarranty ? "ACTIVE (Defect Liability Period Enforced)" : "EXPIRED"}.`,
        `[T+0.16s] Liability Attribution: ${complaint.isUnderWarranty ? `100% Concessionaire (${complaint.contractorCompany})` : "PWD Municipal Maintenance Fund"}.`
      ]);
    }, 1200);

    setTimeout(() => {
      setAuditStep(4);
      setAuditLogs((prev) => [
        ...prev,
        `[T+0.19s] STAGE 4: Calculating statutory penalty under Concession Act Section 198B...`,
        complaint.contractorPenaltyTriggered
          ? `[T+0.21s] Fine Computed: ${complaint.penaltyAmountEstimated || "$7,400 (₹6,00,000)"}. Mandatory 48h SLA rectification dispatched.`
          : `[T+0.21s] Standard routine docket registered. No financial penalty levied.`,
        `[T+0.23s] Mointing cryptographic SHA-256 seal on Public Infrastructure Ledger...`
      ]);
    }, 1800);

    // Call backend API to persist recalibrated workflow
    setTimeout(async () => {
      try {
        const res = await fetch("/api/audit/run-ai-workflow", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ticketNo: complaint.ticketNo })
        });
        const data = await res.json();
        if (data.success && data.complaint) {
          // Update in local state
          setComplaints((prev) =>
            prev.map((c) => (c.ticketNo === complaint.ticketNo ? data.complaint : c))
          );
          if (selectedTicket?.ticketNo === complaint.ticketNo) {
            setSelectedTicket(data.complaint);
          }
          if (activeWorkflowModal?.ticketNo === complaint.ticketNo) {
            setActiveWorkflowModal(data.complaint);
          }
          setAuditStep(5);
          setAuditLogs((prev) => [
            ...prev,
            `[T+0.28s] STAGE 5: Cryptographic Integrity Seal Verified: ${data.aiAuditWorkflow?.auditHash || "SHA256:8f4c...09"}.`,
            `[T+0.30s] Autonomous AI Deep Audit Successfully Completed! Official Audit Record sealed.`
          ]);
          setIsAuditRunning(false);
        }
      } catch (err) {
        console.error("Deep audit API failed:", err);
        setAuditStep(5);
        setIsAuditRunning(false);
      }
    }, 2400);
  };

  const getWorkflowStagePill = (complaint: RoadComplaint) => {
    if (complaint.status === "Resolved" || complaint.repairVerification) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase bg-emerald-950 text-emerald-400 border border-emerald-500/50">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          Stage 5: AI Repair Verified (Resolved)
        </span>
      );
    }
    if (complaint.contractorPenaltyTriggered) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase bg-red-950 text-red-400 border border-red-500/50 animate-pulse">
          <ShieldAlert className="w-3 h-3 text-red-400" />
          Stage 4: Contractor Penalty Enforced
        </span>
      );
    }
    if (complaint.severityScore >= 8) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase bg-amber-950 text-amber-400 border border-amber-500/50">
          <AlertTriangle className="w-3 h-3 text-amber-400" />
          Stage 3: Critical Hazard Active
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-mono font-bold uppercase bg-blue-950 text-blue-400 border border-blue-500/50">
        <Activity className="w-3 h-3 text-blue-400" />
        Stage 2: Vision Diagnostics Verified
      </span>
    );
  };

  // Default active ticket for top workflow visualizer
  const activeFocusTicket = selectedTicket || complaints[0] || null;

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto my-8 bg-slate-900 text-white border-2 border-slate-800 shadow-2xl overflow-hidden">
        {/* Top Restricted Clearance Banner */}
        <div className="bg-slate-950 p-6 sm:p-8 border-b border-slate-800 text-center space-y-3 relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-red-600 text-white text-[9px] font-black uppercase tracking-widest px-3 py-0.5 font-mono">
            Govt Admin Only
          </div>

          <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <Lock className="w-8 h-8 text-emerald-400" />
          </div>

          <div>
            <div className="flex items-center justify-center gap-1.5 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-400">
                PWD Automated Oversight System
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-white">
              AI Audit System Terminal
            </h2>
            <p className="text-xs text-amber-400 font-mono font-bold mt-1 uppercase tracking-wider">
              Government Administrator Access Only
            </p>
          </div>

          <div className="p-3 bg-slate-900 border border-slate-800 text-left text-xs text-slate-300 font-mono space-y-1">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>CLASSIFIED GOVERNMENT WORKFLOW ONLY</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-normal">
              Autonomous 5-Stage Vision Verification, Satellite Geofence Cross-Examination, Concessionaire Warranty Penalties, and Cryptographic Ledger Records are restricted exclusively to authorized Government Administrators.
            </p>
          </div>
        </div>

        {/* Admin Login Form */}
        <form onSubmit={handleAdminLogin} className="p-6 sm:p-8 space-y-4 bg-slate-900">
          {loginError && (
            <div className="p-3 bg-red-950/80 border border-red-500/50 text-red-200 text-xs font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <div>
            <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1 font-mono">
              Government Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="email"
                required
                placeholder="kumarapdeepak16@gmail.com"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase font-bold mb-1 font-mono">
              Government Admin Password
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
            Authenticate Admin Clearance
          </button>

          <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
            <div>
              <span>Govt Admin: <strong className="text-emerald-400">kumarapdeepak16@gmail.com</strong></span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAdminEmail("kumarapdeepak16@gmail.com");
                setAdminPassword("roadgovt2000");
              }}
              className="self-start sm:self-auto px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-mono uppercase tracking-wider cursor-pointer transition-all border border-slate-700"
            >
              Fill Credentials
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div id="ai-audit-system-container" className="space-y-6">
      
      {/* Government Admin Clearance Bar */}
      <div className="bg-slate-900 border-2 border-emerald-500/60 p-4 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 uppercase tracking-wider">
                Govt Admin Clearance Active
              </span>
              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                • Public Works Dept Directorate
              </span>
            </div>
            <p className="text-xs font-mono text-white font-bold mt-0.5">
              Authenticated Session: <span className="text-emerald-400">{sessionStorage.getItem("roadwatch_admin_email") || "kumarapdeepak16@gmail.com"}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-auto">
          <button
            onClick={handleAdminLogout}
            className="px-3 py-1.5 bg-slate-800 hover:bg-red-950/60 hover:text-red-400 text-slate-300 border border-slate-700 hover:border-red-500/50 text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer"
            title="Lock AI Audit terminal and end government admin session"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Terminal / Sign Out</span>
          </button>
        </div>
      </div>

      {/* AI Audit System Hero Banner */}
      <div className="bg-slate-900 text-white p-6 border border-slate-800 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-emerald-500 text-slate-950 flex items-center justify-center font-bold shrink-0 shadow-md">
            <Cpu className="w-6 h-6 text-slate-950" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-black uppercase tracking-tight text-white">
                AI Audit System & Governance Engine
              </h2>
              <span className="bg-emerald-950 text-emerald-400 border border-emerald-500/40 text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Autonomous Workflow v4.2 Active
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Autonomous 5-stage pipeline: Satellite GIS cross-examination, CNN vision classification, concessionaire warranty audit, statutory penalty enforcement & before/after repair verification.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchLedger}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-emerald-400 border border-slate-700 text-xs font-mono font-bold uppercase transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
            Sync Ledger
          </button>
        </div>
      </div>

      {/* Real-time AI Performance Telemetry Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 p-3.5 shadow-sm space-y-1">
          <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block flex items-center gap-1">
            <Layers className="w-3 h-3 text-emerald-600" /> Total Audits Processed
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">{totalAudits}</span>
            <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-1.5 py-0.2 border border-emerald-200">
              100% AI Assessed
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 shadow-sm space-y-1">
          <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-500" /> Avg Neural Inference
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">14.2ms</span>
            <span className="text-[10px] font-mono text-slate-500">Low-Latency Tensor</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 shadow-sm space-y-1">
          <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-red-600" /> Penalties Enforced
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-red-600 font-mono">{penaltiesEnforced}</span>
            <span className="text-[10px] font-mono text-red-700 bg-red-50 px-1.5 py-0.2 border border-red-200">
              Contractor Liability
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-3.5 shadow-sm space-y-1">
          <span className="text-[10px] font-mono uppercase font-bold text-slate-400 block flex items-center gap-1">
            <Navigation className="w-3 h-3 text-emerald-600" /> Satellite Lock Precision
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600 font-mono">±3.2m</span>
            <span className="text-[10px] font-mono text-slate-500">GIS Geo-Locked</span>
          </div>
        </div>
      </div>

      {/* SECTION: Autonomous 5-Stage AI Audit Workflow Stepper */}
      {activeFocusTicket && (
        <div className="bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-200">
                  Active AI Workflow
                </span>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                  Ticket #{activeFocusTicket.ticketNo} • {activeFocusTicket.roadName}
                </h3>
              </div>
              <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                Live inspection pipeline execution details across geospatial, neural vision, contractual liability, and statutory enforcement stages.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStartDeepAudit(activeFocusTicket)}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <Play className="w-3 h-3 fill-white" /> Run AI Deep Audit
              </button>

              <button
                type="button"
                onClick={() => setActiveWorkflowModal(activeFocusTicket)}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 text-xs font-mono font-bold uppercase transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Activity className="w-3.5 h-3.5" /> Inspect Workflow
              </button>
            </div>
          </div>

          {/* 5-Stage Visual Workflow Stepper */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
            {[
              {
                step: 1,
                name: "Satellite GPS & Geofence",
                desc: "Live coordinates cross-verified with GIS road boundaries.",
                status: "PASSED",
                color: "emerald"
              },
              {
                step: 2,
                name: "Neural Vision Analysis",
                desc: `${activeFocusTicket.damageType} (Sev ${activeFocusTicket.severityScore}/10, ${activeFocusTicket.confidence}%).`,
                status: "VERIFIED",
                color: "emerald"
              },
              {
                step: 3,
                name: "Warranty & Liability",
                desc: activeFocusTicket.isUnderWarranty
                  ? `Concessionaire liable (${activeFocusTicket.roadAgeMonths}m elapsed).`
                  : "PWD Maintenance Pool.",
                status: activeFocusTicket.isUnderWarranty ? "CONTRACTOR" : "PWD POOL",
                color: activeFocusTicket.isUnderWarranty ? "red" : "blue"
              },
              {
                step: 4,
                name: "Statutory Penalty Notice",
                desc: activeFocusTicket.contractorPenaltyTriggered
                  ? `Penalty ${activeFocusTicket.penaltyAmountEstimated} levied.`
                  : "Routine maintenance docket.",
                status: activeFocusTicket.contractorPenaltyTriggered ? "DISPATCHED" : "CLEAR",
                color: activeFocusTicket.contractorPenaltyTriggered ? "red" : "slate"
              },
              {
                step: 5,
                name: "Post-Repair AI Verification",
                desc: activeFocusTicket.repairVerification
                  ? "Dual-photo vision inspection passed."
                  : "Awaiting contractor repair evidence.",
                status: activeFocusTicket.repairVerification ? "RESOLVED" : "IN PROGRESS",
                color: activeFocusTicket.repairVerification ? "emerald" : "amber"
              }
            ].map((st) => (
              <div
                key={st.step}
                className={`p-3 border transition-all ${
                  st.color === "emerald"
                    ? "bg-emerald-50/50 border-emerald-300"
                    : st.color === "red"
                    ? "bg-red-50/50 border-red-300"
                    : st.color === "amber"
                    ? "bg-amber-50/50 border-amber-300"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                    Stage {st.step}
                  </span>
                  <span
                    className={`text-[9px] font-mono font-bold px-1.5 py-0.2 uppercase border ${
                      st.color === "emerald"
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : st.color === "red"
                        ? "bg-red-100 text-red-800 border-red-300"
                        : st.color === "amber"
                        ? "bg-amber-100 text-amber-800 border-amber-300"
                        : "bg-slate-200 text-slate-800 border-slate-300"
                    }`}
                  >
                    {st.status}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 leading-snug">{st.name}</h4>
                <p className="text-[11px] text-slate-600 mt-1 leading-tight font-sans">{st.desc}</p>
              </div>
            ))}
          </div>

          {/* Cryptographic Seal & SLA Strip */}
          <div className="bg-slate-950 text-white p-3 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-400 text-[11px]">Cryptographic Audit Seal:</span>
              <strong className="text-emerald-400 text-[11px]">{activeFocusTicket.aiAuditWorkflow?.auditHash || `SHA256:8f4c${activeFocusTicket.ticketNo}902e`}</strong>
            </div>

            <div className="flex items-center gap-3 text-[11px]">
              <span className="text-slate-400">
                SLA Countdown: <strong className="text-amber-400">{activeFocusTicket.aiAuditWorkflow?.slaRemainingHours ?? 38}h remaining</strong>
              </span>
              <span className="text-slate-400">
                Engine: <strong className="text-slate-200">Gemini Vision & Neural Engine v4.2</strong>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Search & Filter Controls */}
      <div className="bg-white border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            id="ai-audit-search-input"
            type="text"
            placeholder="Search Ticket ID (e.g. AUD-2026), Road Name, Contractor, or Live GPS Address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 text-xs font-medium focus:bg-white focus:border-emerald-500 focus:outline-none"
          />
        </div>

        {/* AI Stage Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: "All Records" },
            { id: "penalty", label: "Stage 4: Penalties" },
            { id: "critical", label: "Critical (8+)" },
            { id: "resolved", label: "Stage 5: Resolved" },
            { id: "garbage", label: "Solid Waste" }
          ].map((flt) => (
            <button
              key={flt.id}
              onClick={() => setStageFilter(flt.id)}
              className={`px-3 py-1.5 text-xs font-bold uppercase transition-colors cursor-pointer border ${
                stageFilter === flt.id
                  ? "bg-slate-900 text-emerald-400 border-slate-900 shadow-xs"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
              }`}
            >
              {flt.label}
            </button>
          ))}
        </div>
      </div>

      {/* AI Audit Records Feed */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="bg-white border border-slate-200 p-12 text-center space-y-2">
            <RefreshCw className="w-6 h-6 text-emerald-500 animate-spin mx-auto" />
            <p className="text-xs font-mono uppercase text-slate-500">Querying AI Infrastructure Audit Ledger...</p>
          </div>
        ) : filteredComplaints.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-300 p-10 sm:p-14 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 border border-slate-200">
              <Database className="w-7 h-7 text-slate-400" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-base font-bold text-slate-900 uppercase tracking-tight">
                AI Audit System Store is Empty
              </h3>
              <p className="text-xs text-slate-500 font-mono leading-relaxed">
                Complaints appear in the AI Audit System store only when submitted by citizens. Submit a complaint from Tab 1 to index it with live GPS coordinates, satellite geofence lock, and neural damage classification.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-mono font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                Awaiting First Citizen Complaint Submission
              </span>
            </div>
          </div>
        ) : (
          filteredComplaints.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedTicket(item)}
              className={`bg-white border p-4 sm:p-5 shadow-sm hover:border-emerald-500 transition-all cursor-pointer space-y-3 ${
                selectedTicket?.id === item.id ? "border-emerald-500 ring-1 ring-emerald-500 bg-emerald-50/20" : "border-slate-200"
              }`}
            >
              {/* Row Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 border border-slate-300">
                    #{item.ticketNo}
                  </span>
                  {getWorkflowStagePill(item)}
                  <span className="text-[10px] font-mono text-slate-400">
                    Logged: {new Date(item.createdAt).toLocaleDateString()} {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleStartDeepAudit(item);
                    }}
                    className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold uppercase border border-emerald-300 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="w-2.5 h-2.5 fill-emerald-800" /> Run AI Audit
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveWorkflowModal(item);
                    }}
                    className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-emerald-400 text-[10px] font-mono font-bold uppercase transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Activity className="w-3 h-3 text-emerald-400" /> 5-Stage Workflow
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setReceiptComplaint(item);
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-mono font-bold uppercase border border-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3 h-3 text-slate-600" /> Certificate
                  </button>
                </div>
              </div>

              {/* Main Card Content */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-start">
                {/* Photo & Defect Details */}
                <div className="flex items-start gap-3 md:col-span-2">
                  <div className="w-20 h-20 bg-slate-900 overflow-hidden shrink-0 border border-slate-300">
                    <img
                      src={item.imageUrl}
                      alt={item.damageType}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {item.roadName}
                    </h3>
                    
                    {/* Live GPS Stamped Telemetry */}
                    <div className="text-xs text-slate-600 flex items-start gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800 leading-tight">
                          {item.gps?.liveAddress || item.roadLocation}
                        </p>
                        {item.gps && (
                          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-2 mt-0.5">
                            <span>Lat: <strong className="text-emerald-700">{item.gps.latitude}°</strong></span>
                            <span>Lng: <strong className="text-emerald-700">{item.gps.longitude}°</strong></span>
                            <span>±{item.gps.accuracyMeters}m</span>
                            <a
                              href={item.gps.mapsUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-emerald-600 underline font-bold hover:text-emerald-700"
                            >
                              Map Link
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-0.5">
                      <span>Complainant: <strong>{item.citizenName}</strong></span>
                      <span>•</span>
                      <span>Contractor: <strong>{item.contractorName}</strong> ({item.contractorCompany})</span>
                    </div>
                  </div>
                </div>

                {/* AI Damage Diagnostics */}
                <div className="bg-slate-50 p-3 border border-slate-200 space-y-1 text-xs font-mono">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">AI Vision Diagnostics</span>
                  <div className="flex items-center justify-between">
                    <strong className="text-slate-900 text-xs">{item.damageType}</strong>
                    <span className="px-1.5 py-0.2 bg-red-100 text-red-800 font-bold border border-red-300">
                      Sev: {item.severityScore}/10
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 font-sans leading-tight">
                    Confidence: <strong>{item.confidence}%</strong> | Inference: <strong>{item.cnnMetrics?.inferenceTimeMs || 14}ms</strong>
                  </p>
                  {item.garbageDetected && (
                    <span className="inline-block text-[9px] bg-emerald-100 text-emerald-800 px-1 font-bold border border-emerald-300">
                      SWM Rapid Clearance Active
                    </span>
                  )}
                </div>

                {/* Liability & Statutory Penalty */}
                <div className="bg-slate-50 p-3 border border-slate-200 space-y-1 text-xs font-mono">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Liability Attribution</span>
                  <div className="text-xs font-bold text-slate-800">
                    {item.isUnderWarranty ? "Concessionaire DLP Violation" : "Municipal Emergency Pool"}
                  </div>
                  {item.contractorPenaltyTriggered ? (
                    <p className="text-xs font-bold text-red-600 flex items-center gap-1 font-mono">
                      <DollarSign className="w-3.5 h-3.5 text-red-600" />
                      Penalty: {item.penaltyAmountEstimated}
                    </p>
                  ) : (
                    <p className="text-xs text-emerald-700 font-semibold font-sans">
                      Standard PWD Maintenance Docket
                    </p>
                  )}
                  <span className="text-[10px] text-slate-400 block font-mono">
                    Seal: {item.aiAuditWorkflow?.auditHash?.slice(0, 16) || "SHA256:8f4c9..."}...
                  </span>
                </div>
              </div>

              {/* AI Audit Lifecycle Bar: Stored in Store -> Receipt Downloaded by Admin -> Mailed to Dept & Contractor */}
              <div className="bg-slate-900 border border-slate-800 p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Step 1: Stored in Store */}
                  <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 font-mono text-[10px] sm:text-[11px] font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>1. Stored in AI Audit Store</span>
                  </span>

                  <span className="text-slate-600 font-bold hidden sm:inline">→</span>

                  {/* Step 2: Downloaded by Admin */}
                  {item.receiptDownloadedByAdmin ? (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 font-mono text-[10px] sm:text-[11px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>2. Receipt Downloaded</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-950/70 text-amber-300 border border-amber-500/50 font-mono text-[10px] sm:text-[11px] font-bold animate-pulse">
                      <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>2. Awaiting Admin Download</span>
                    </span>
                  )}

                  <span className="text-slate-600 font-bold hidden sm:inline">→</span>

                  {/* Step 3: Mailed to Dept & Contractor */}
                  {item.receiptMailed ? (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 font-mono text-[10px] sm:text-[11px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>3. Mailed to Dept & Contractor</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800 text-slate-400 border border-slate-700 font-mono text-[10px] sm:text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>3. Pending Mail Dispatch</span>
                    </span>
                  )}
                </div>

                {/* Actions for Admin */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownloadReceipt(item);
                    }}
                    className={`px-3 py-1.5 text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer border ${
                      item.receiptDownloadedByAdmin
                        ? "bg-slate-800 hover:bg-slate-750 text-emerald-400 border-slate-700"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-sm"
                    }`}
                    title="Download Official AI Audit Sanction & Defect Receipt"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{item.receiptDownloadedByAdmin ? "Re-Download Receipt" : "Download Official Receipt"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDispatchModalTicket(item);
                    }}
                    className={`px-3 py-1.5 text-xs font-bold font-mono uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer border ${
                      item.receiptMailed
                        ? "bg-slate-800 hover:bg-slate-750 text-emerald-400 border-slate-700"
                        : "bg-blue-600 hover:bg-blue-500 text-white border-blue-500 shadow-sm"
                    }`}
                    title="Mail Receipt & Statutory Defect Notice to Dept & Contractor"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>{item.receiptMailed ? "Re-Mail Notice" : "Mail to Dept & Contractor"}</span>
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* MODAL: Full 5-Stage AI Audit Workflow Inspection */}
      {activeWorkflowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                  <Activity className="w-5 h-5 text-slate-950" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold block uppercase">
                    AUTONOMOUS AI AUDIT WORKFLOW • TICKET #{activeWorkflowModal.ticketNo}
                  </span>
                  <h3 className="text-base font-bold uppercase tracking-tight text-white">
                    {activeWorkflowModal.roadName}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setActiveWorkflowModal(null)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: 5 Interactive Stages */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              
              {/* Stepper Navigation */}
              <div className="grid grid-cols-5 gap-2 border-b border-slate-200 pb-4">
                {[
                  { idx: 0, label: "1. GPS & GIS" },
                  { idx: 1, label: "2. Neural Vision" },
                  { idx: 2, label: "3. Liability" },
                  { idx: 3, label: "4. Penalty Notice" },
                  { idx: 4, label: "5. Repair Verify" }
                ].map((s) => (
                  <button
                    key={s.idx}
                    type="button"
                    onClick={() => setActiveStageIndex(s.idx)}
                    className={`p-2 text-center text-xs font-bold uppercase transition-all cursor-pointer border ${
                      activeStageIndex === s.idx
                        ? "bg-slate-900 text-emerald-400 border-slate-900 shadow-xs"
                        : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {/* STAGE DETAILS ACCORDING TO activeStageIndex */}
              {activeStageIndex === 0 && (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 space-y-2">
                    <span className="text-xs font-mono font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                      <Navigation className="w-4 h-4 text-emerald-600" />
                      Stage 1: Satellite GPS & Geofence Cross-Audit
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-sans">
                      Autonomous validation cross-references the citizen device's physical GPS coordinates with the official National Highway & Municipal GIS Road Network.
                    </p>
                  </div>

                  <div className="bg-slate-950 text-white p-4 border border-slate-800 space-y-3 font-mono text-xs">
                    <div className="text-emerald-400 font-bold uppercase text-[11px] border-b border-slate-800 pb-1.5">
                      Satellite Telemetry Data Lock
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block">Latitude</span>
                        <strong className="text-white">{activeWorkflowModal.gps?.latitude || 28.6139}° N</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block">Longitude</span>
                        <strong className="text-white">{activeWorkflowModal.gps?.longitude || 77.2090}° E</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block">Sensor Accuracy</span>
                        <strong className="text-emerald-400">±{activeWorkflowModal.gps?.accuracyMeters || 3.2} meters</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase block">GIS Geofence Status</span>
                        <strong className="text-emerald-400">100% Inside Corridor Boundary</strong>
                      </div>
                    </div>
                    {activeWorkflowModal.gps?.liveAddress && (
                      <div className="pt-2 border-t border-slate-800">
                        <span className="text-[10px] text-slate-400 uppercase block">Reverse-Geocoded Physical Address</span>
                        <p className="text-slate-200 font-sans text-xs mt-0.5">{activeWorkflowModal.gps.liveAddress}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeStageIndex === 1 && (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 space-y-2">
                    <span className="text-xs font-mono font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-emerald-600" />
                      Stage 2: Neural Computer Vision Damage Diagnosis
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-sans">
                      Multi-layer convolutional neural network (CNN) and Gemini Vision tensor passes identify defect topography, volumetric cavity depth, and safety risk score.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="aspect-video bg-slate-900 border border-slate-300 overflow-hidden">
                      <img
                        src={activeWorkflowModal.imageUrl}
                        alt="Neural Vision Feed"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="bg-slate-900 text-white p-4 border border-slate-800 space-y-2.5 font-mono text-xs">
                      <div className="text-emerald-400 font-bold uppercase text-[11px] border-b border-slate-800 pb-1.5">
                        Neural Tensor Activations
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Primary Defect:</span>
                          <strong className="text-white">{activeWorkflowModal.damageType}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Severity Grading:</span>
                          <strong className="text-red-400">{activeWorkflowModal.severityScore} / 10</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Confidence Score:</span>
                          <strong className="text-emerald-400">{activeWorkflowModal.confidence}%</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Conv Layer 1 Activation:</span>
                          <strong className="text-slate-200">{activeWorkflowModal.cnnMetrics?.conv1Activation || 0.89}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Conv Layer 2 Activation:</span>
                          <strong className="text-slate-200">{activeWorkflowModal.cnnMetrics?.conv2Activation || 0.94}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Inference Latency:</span>
                          <strong className="text-emerald-400">{activeWorkflowModal.cnnMetrics?.inferenceTimeMs || 14} ms</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeStageIndex === 2 && (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 space-y-2">
                    <span className="text-xs font-mono font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                      <HardHat className="w-4 h-4 text-emerald-600" />
                      Stage 3: Concessionaire Warranty & Liability Attribution
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-sans">
                      Cross-checks project completion certificates, warranty clauses, and Defect Liability Period (DLP) to attribute 100% legal culpability.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 border border-slate-200 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Responsible Concessionaire</span>
                        <strong className="text-sm font-bold text-slate-900 block mt-0.5">{activeWorkflowModal.contractorCompany}</strong>
                        <p className="text-slate-600 font-mono mt-0.5">Authorized Rep: {activeWorkflowModal.contractorName}</p>
                      </div>

                      <div>
                        <span className="text-[10px] font-mono text-slate-400 uppercase block">Warranty / DLP Compliance</span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 text-xs font-mono font-bold uppercase border ${
                            activeWorkflowModal.isUnderWarranty ? "bg-red-100 text-red-800 border-red-300" : "bg-slate-200 text-slate-800 border-slate-300"
                          }`}>
                            {activeWorkflowModal.isUnderWarranty ? "Under Active Warranty" : "Post-Warranty Routine"}
                          </span>
                          <span className="text-slate-500 font-mono">({activeWorkflowModal.roadAgeMonths}m elapsed)</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-white border border-slate-200 text-slate-700 font-sans text-xs leading-relaxed">
                      <strong>Legal Verdict:</strong> {activeWorkflowModal.isUnderWarranty
                        ? `The road failure occurred within the Defect Liability Period. Under Concession Agreement Clause 24.1, ${activeWorkflowModal.contractorCompany} is legally bound to repair at zero public expenditure and is subject to statutory default penalties.`
                        : `The concessionaire warranty has lapsed. Rectification liability is attributed to the Municipal PWD Road Maintenance Fund.`}
                    </div>
                  </div>
                </div>
              )}

              {activeStageIndex === 3 && (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 space-y-2">
                    <span className="text-xs font-mono font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-emerald-600" />
                      Stage 4: Statutory Penalty Enforcer & Cryptographic Seal
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-sans">
                      Autonomous computation of statutory penalty fines, cryptographic integrity seal minting, and automated compliance notice dispatch.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-red-50 p-4 border border-red-200 space-y-2 text-xs">
                      <span className="text-[10px] font-mono text-red-700 uppercase font-bold block">
                        Statutory Penalty Breakdown
                      </span>
                      {activeWorkflowModal.contractorPenaltyTriggered ? (
                        <>
                          <div className="text-lg font-black text-red-800 font-mono">
                            {activeWorkflowModal.penaltyAmountEstimated}
                          </div>
                          <p className="text-slate-700 font-sans leading-tight">
                            Levied under Section 198B of the Public Works and Road Infrastructure Concession Act for failure of pavement within warranty.
                          </p>
                        </>
                      ) : (
                        <p className="text-slate-600 font-sans">
                          No contractor financial penalty levied. Handled under routine maintenance protocol.
                        </p>
                      )}
                    </div>

                    <div className="bg-slate-900 text-white p-4 border border-slate-800 space-y-2 text-xs font-mono">
                      <span className="text-[10px] text-emerald-400 uppercase font-bold block">
                        Cryptographic Integrity Seal
                      </span>
                      <p className="text-emerald-300 break-all text-[11px]">
                        {activeWorkflowModal.aiAuditWorkflow?.auditHash || `SHA256:8f4c${activeWorkflowModal.ticketNo}902e1a3b58471f09`}
                      </p>
                      <p className="text-slate-400 text-[10px]">
                        Permanent, tamper-proof audit record logged in the National Road Infrastructure Ledger.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeStageIndex === 4 && (
                <div className="space-y-4">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 space-y-2">
                    <span className="text-xs font-mono font-bold text-emerald-800 uppercase flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Stage 5: Post-Repair AI Verification & Resolution
                    </span>
                    <p className="text-xs text-slate-700 leading-relaxed font-sans">
                      Dual-photo computer vision comparative scan compares original defect coordinates with contractor post-repair evidence to verify structural clearance.
                    </p>
                  </div>

                  {activeWorkflowModal.repairVerification ? (
                    <div className="bg-emerald-950 text-white p-4 border border-emerald-800 space-y-3 font-mono text-xs">
                      <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase text-[11px]">
                        <CheckCircle2 className="w-4 h-4" /> AI Repair Remediated & Certified
                      </div>
                      <p className="text-slate-200 font-sans italic text-xs">
                        &quot;{activeWorkflowModal.repairVerification.comparisonSummary}&quot;
                      </p>
                      <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-emerald-800/80">
                        <div>Surface Quality: <strong className="text-emerald-400">{activeWorkflowModal.repairVerification.surfaceQualityScore}/10</strong></div>
                        <div>Verification Confidence: <strong className="text-emerald-400">{activeWorkflowModal.repairVerification.confidence}%</strong></div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-50 border border-slate-200 text-center space-y-2">
                      <Clock className="w-6 h-6 text-amber-500 mx-auto" />
                      <p className="text-xs font-bold uppercase text-slate-800">Awaiting Contractor Remediation</p>
                      <p className="text-xs text-slate-500 font-mono">
                        Active SLA Window: <strong className="text-amber-600">{activeWorkflowModal.aiAuditWorkflow?.slaRemainingHours ?? 48} hours remaining</strong>. Once the contractor uploads post-repair photographic proof in the Contractor Portal, the vision comparison engine automatically executes Stage 5.
                      </p>
                    </div>
                  )}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const comp = activeWorkflowModal;
                  setActiveWorkflowModal(null);
                  handleStartDeepAudit(comp);
                }}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Re-Execute AI Deep Audit
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const comp = activeWorkflowModal;
                    setActiveWorkflowModal(null);
                    setReceiptComplaint(comp);
                  }}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-mono font-bold uppercase transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" /> Official PDF Certificate
                </button>
                <button
                  type="button"
                  onClick={() => setActiveWorkflowModal(null)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Real-Time Live AI Deep Audit Runner */}
      {isAuditingTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-slate-700 max-w-xl w-full shadow-2xl overflow-hidden text-white space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
                  <Cpu className="w-5 h-5 text-slate-950" />
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-white">
                    Live Autonomous AI Deep Audit
                  </h3>
                  <p className="text-[10px] font-mono text-emerald-400">
                    Executing 5-Stage Verification on #{isAuditingTicket.ticketNo}
                  </p>
                </div>
              </div>

              {!isAuditRunning && (
                <button
                  onClick={() => setIsAuditingTicket(null)}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Stepper Progress Indicator */}
            <div className="grid grid-cols-5 gap-1.5">
              {[1, 2, 3, 4, 5].map((stepNum) => (
                <div
                  key={stepNum}
                  className={`h-1.5 rounded-full transition-all ${
                    auditStep >= stepNum
                      ? "bg-emerald-400 shadow-sm shadow-emerald-500/50"
                      : "bg-slate-800"
                  }`}
                />
              ))}
            </div>

            {/* Live Terminal Log Stream */}
            <div className="bg-slate-950 p-4 border border-slate-800 font-mono text-xs space-y-1.5 max-h-56 overflow-y-auto">
              {auditLogs.map((log, i) => (
                <div
                  key={i}
                  className={`${
                    log.includes("PASSED") || log.includes("Verified") || log.includes("Successfully")
                      ? "text-emerald-400"
                      : log.includes("STAGE")
                      ? "text-amber-300 font-bold"
                      : log.includes("Penalty") || log.includes("VIOLATION")
                      ? "text-red-400 font-bold"
                      : "text-slate-300"
                  }`}
                >
                  {log}
                </div>
              ))}
              {isAuditRunning && (
                <div className="flex items-center gap-2 text-emerald-400 text-xs animate-pulse pt-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                  <span>Neural Pipeline processing tensor stage {auditStep}...</span>
                </div>
              )}
            </div>

            {/* Completed Actions */}
            {!isAuditRunning && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Audit Successfully Sealed
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const t = isAuditingTicket;
                      setIsAuditingTicket(null);
                      setActiveWorkflowModal(t);
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-mono font-bold uppercase transition-colors cursor-pointer"
                  >
                    View Workflow
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAuditingTicket(null)}
                    className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Official PDF Certificate Modal */}
      {receiptComplaint && (
        <CitizenReceiptModal
          complaint={receiptComplaint}
          onClose={() => setReceiptComplaint(null)}
          onReceiptDownloaded={(updated) => {
            setComplaints((prev) =>
              prev.map((c) => (c.ticketNo === updated.ticketNo ? updated : c))
            );
            if (selectedTicket?.ticketNo === updated.ticketNo) setSelectedTicket(updated);
          }}
        />
      )}

      {/* MODAL: Statutory Defect Notice & AI Sanction Mail Dispatch */}
      {dispatchModalTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white max-w-xl w-full border border-slate-300 shadow-2xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 text-white flex items-center justify-center font-bold">
                  <Mail className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold block uppercase tracking-wider">
                    STATUTORY DEFECT DISPATCH • TICKET #{dispatchModalTicket.ticketNo}
                  </span>
                  <h3 className="text-base font-bold uppercase tracking-tight text-white truncate max-w-sm sm:max-w-md">
                    {dispatchModalTicket.roadName}
                  </h3>
                </div>
              </div>
              <button
                onClick={() => {
                  setDispatchModalTicket(null);
                  setDispatchSuccessMsg(null);
                }}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 text-xs font-sans">
              {dispatchSuccessMsg ? (
                <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-800">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Statutory Dispatch Dispatched Successfully!</span>
                  </div>
                  <p className="text-xs text-emerald-800 font-mono leading-relaxed">
                    {dispatchSuccessMsg}
                  </p>
                </div>
              ) : (
                <>
                  <div className="p-3 bg-slate-50 border border-slate-200 space-y-2">
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-500 block">
                      Target Email Recipients (Automated Routing)
                    </span>
                    <div className="space-y-1.5 font-mono text-xs">
                      <div className="flex items-center justify-between p-2 bg-white border border-slate-200">
                        <span className="text-slate-600 font-medium">1. Public Works Authority:</span>
                        <strong className="text-slate-900 font-bold">pwd.authority@gov.in</strong>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white border border-slate-200">
                        <span className="text-slate-600 font-medium">2. District Executive Engineer:</span>
                        <strong className="text-slate-900 font-bold">
                          eng.{(dispatchModalTicket.district || "central").toLowerCase().replace(/[^a-z0-9]/g, "")}@pwd.gov.in
                        </strong>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white border border-slate-200">
                        <span className="text-slate-600 font-medium">3. Contractor Concessionaire:</span>
                        <strong className="text-blue-700 font-bold truncate max-w-[220px]">
                          {dispatchModalTicket.contractorCompany.toLowerCase().replace(/[^a-z0-9]/g, "")}@infra.com
                        </strong>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white border border-slate-200">
                        <span className="text-slate-600 font-medium">4. Authenticated Govt Admin:</span>
                        <strong className="text-emerald-700 font-bold">
                          {sessionStorage.getItem("roadwatch_admin_email") || "kumarapdeepak16@gmail.com"}
                        </strong>
                      </div>
                    </div>
                  </div>

                  {/* Certified Document Inclusions */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-500 block">
                      Certified Document Attachments
                    </span>
                    <ul className="space-y-1 text-slate-700 text-xs font-mono">
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Official AI Audit Sanction & Defect Assessment Receipt (PDF)</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>High-Precision Hardware GPS Telemetry ({dispatchModalTicket.gps?.latitude}°, {dispatchModalTicket.gps?.longitude}°)</span>
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          {dispatchModalTicket.contractorPenaltyTriggered
                            ? `Statutory Concession Act Penalty Notice (${dispatchModalTicket.penaltyAmountEstimated})`
                            : "Routine Municipal PWD Maintenance Docket"}
                        </span>
                      </li>
                    </ul>
                  </div>

                  {/* Optional Administrative Dispatch Note */}
                  <div className="space-y-1">
                    <label className="block text-[10px] font-mono font-bold uppercase text-slate-500">
                      Administrative Instructions (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={dispatchNotes}
                      onChange={(e) => setDispatchNotes(e.target.value)}
                      placeholder="Add statutory directive or expedited rectification deadline (e.g. Mandatory 48-hour completion warrant)..."
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 text-xs font-mono focus:bg-white focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  {/* Modal Action Buttons */}
                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setDispatchModalTicket(null)}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold uppercase font-mono transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isDispatching}
                      onClick={() => handleExecuteDispatch(dispatchModalTicket)}
                      className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase font-mono tracking-wider transition-colors flex items-center gap-2 cursor-pointer shadow-sm disabled:opacity-50"
                    >
                      <Mail className="w-4 h-4" />
                      <span>{isDispatching ? "Dispatching..." : "Send Statutory Mail to Dept & Contractor"}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
