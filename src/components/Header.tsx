import React from "react";
import { ShieldAlert, Database, ClipboardList, Zap, Building2, HardHat, Lock, ShieldCheck } from "lucide-react";

export type NavigationTab = "complaint" | "government" | "contractor" | "ledger";

interface HeaderProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  onOpenQrModal?: () => void;
  scannedRoadName?: string;
  isAdmin?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  scannedRoadName,
  isAdmin = false
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white border-b-4 border-emerald-500 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Brand Title */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-500 text-slate-950 font-black text-xl sm:text-2xl flex items-center justify-center shrink-0 shadow-md">
              R
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tighter uppercase text-white">
                  RoadWatch <span className="text-emerald-400">AI</span>
                </h1>
              </div>
              <p className="text-xs font-mono text-slate-400 hidden sm:block">
                AI Road Infrastructure & Autonomous Audit System
              </p>
            </div>
          </div>

          {/* Audit System Status */}
          <div className="flex items-center gap-2 sm:gap-3">

            {isAdmin ? (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-950/80 border border-emerald-500/50 text-xs font-mono text-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Govt Admin Clearance</span>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-800/80 border border-slate-700 text-xs font-mono text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>AI Audit Engine Online</span>
              </div>
            )}
          </div>
        </div>

        {/* Top 4 Navigation Tabs - Balanced Grid Layout */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 sm:gap-2 border-t border-slate-800 pt-2.5 pb-2.5">
          
          {/* Tab 1: Citizen Complaint */}
          <button
            id="tab-complaint-btn"
            onClick={() => setActiveTab("complaint")}
            className={`flex items-center justify-between px-3 sm:px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border rounded-xs ${
              activeTab === "complaint"
                ? "bg-slate-800 text-emerald-400 border-emerald-500 shadow-md ring-1 ring-emerald-500/40"
                : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800/60 border-slate-800"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-5 h-5 flex items-center justify-center font-mono text-[10px] font-black shrink-0 ${
                activeTab === "complaint" ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"
              }`}>
                1
              </span>
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span className="truncate">Citizen Complaint</span>
            </div>
            <span className="text-[9px] font-mono font-normal text-slate-500 hidden xl:inline">
              Public
            </span>
          </button>

          {/* Tab 2: Government Dashboard */}
          <button
            id="tab-government-btn"
            onClick={() => setActiveTab("government")}
            className={`flex items-center justify-between px-3 sm:px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border rounded-xs ${
              activeTab === "government"
                ? "bg-slate-800 text-emerald-400 border-emerald-500 shadow-md ring-1 ring-emerald-500/40"
                : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800/60 border-slate-800"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-5 h-5 flex items-center justify-center font-mono text-[10px] font-black shrink-0 ${
                activeTab === "government" ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"
              }`}>
                2
              </span>
              <Building2 className="w-4 h-4 shrink-0" />
              <span className="truncate">Govt Dashboard</span>
            </div>
            {isAdmin ? (
              <span className="text-[9px] font-mono px-1.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-500/40 uppercase shrink-0">
                Active
              </span>
            ) : (
              <span className="text-[9px] font-mono px-1.5 py-0.5 bg-slate-800 text-slate-400 border border-slate-700 uppercase flex items-center gap-0.5 shrink-0">
                <Lock className="w-2.5 h-2.5" /> Admin
              </span>
            )}
          </button>

          {/* Tab 3: Contractor Portal */}
          <button
            id="tab-contractor-btn"
            onClick={() => setActiveTab("contractor")}
            className={`flex items-center justify-between px-3 sm:px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border rounded-xs ${
              activeTab === "contractor"
                ? "bg-slate-800 text-emerald-400 border-emerald-500 shadow-md ring-1 ring-emerald-500/40"
                : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800/60 border-slate-800"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-5 h-5 flex items-center justify-center font-mono text-[10px] font-black shrink-0 ${
                activeTab === "contractor" ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"
              }`}>
                3
              </span>
              <HardHat className="w-4 h-4 shrink-0" />
              <span className="truncate">Contractor Portal</span>
            </div>
            <span className="text-[9px] font-mono font-normal text-slate-500 hidden xl:inline">
              Repairs
            </span>
          </button>

          {/* Tab 4: AI Audit System */}
          <button
            id="tab-ledger-btn"
            onClick={() => setActiveTab("ledger")}
            className={`flex items-center justify-between px-3 sm:px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer border rounded-xs ${
              activeTab === "ledger"
                ? "bg-slate-800 text-emerald-400 border-emerald-500 shadow-md ring-1 ring-emerald-500/40"
                : "bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800/60 border-slate-800"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className={`w-5 h-5 flex items-center justify-center font-mono text-[10px] font-black shrink-0 ${
                activeTab === "ledger" ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"
              }`}>
                4
              </span>
              <Zap className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">AI Audit System</span>
            </div>
            {isAdmin ? (
              <span className="text-[9px] font-mono px-1.5 py-0.5 bg-emerald-950 text-emerald-400 border border-emerald-500/40 uppercase flex items-center gap-1 shrink-0">
                <ShieldCheck className="w-2.5 h-2.5" /> Cleared
              </span>
            ) : (
              <span className="text-[9px] font-mono px-1.5 py-0.5 bg-amber-950/70 text-amber-400 border border-amber-500/40 uppercase flex items-center gap-1 shrink-0">
                <Lock className="w-2.5 h-2.5" /> Govt Admin
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
