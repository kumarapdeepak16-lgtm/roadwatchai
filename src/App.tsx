import React, { useState, useEffect } from "react";
import { RoadRecord } from "./types";
import { Header, NavigationTab } from "./components/Header";
import { QrScannerModal } from "./components/QrScannerModal";
import { ComplaintForm } from "./components/ComplaintForm";
import { GovernmentDashboard } from "./components/GovernmentDashboard";
import { ContractorDashboard } from "./components/ContractorDashboard";
import { AuditLedger } from "./components/AuditLedger";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default function App() {
  const [roads, setRoads] = useState<RoadRecord[]>([]);
  const [selectedRoad, setSelectedRoad] = useState<RoadRecord | null>(null);
  const [activeTab, setActiveTab] = useState<NavigationTab>("complaint");
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [submittedTicketNo, setSubmittedTicketNo] = useState<string | null>(null);
  const [isLoadingRoads, setIsLoadingRoads] = useState(true);

  // Government Admin Authentication State
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem("roadwatch_admin_auth") === "true";
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setIsAdmin(sessionStorage.getItem("roadwatch_admin_auth") === "true");
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Fetch pre-configured road records on mount
  useEffect(() => {
    fetch("/api/roads")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.roads && data.roads.length > 0) {
          setRoads(data.roads);
          setSelectedRoad(data.roads[0]); // Default to first road
        }
      })
      .catch((err) => console.error("Error fetching roads database:", err))
      .finally(() => setIsLoadingRoads(false));
  }, []);

  const handleSelectRoad = (road: RoadRecord) => {
    setSelectedRoad(road);
    setSubmittedTicketNo(null);
  };

  const handleSubmitSuccess = (ticketNo: string) => {
    setSubmittedTicketNo(ticketNo);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans antialiased">
      
      {/* Top Application Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenQrModal={() => setIsQrModalOpen(true)}
        scannedRoadName={selectedRoad?.name}
        isAdmin={isAdmin}
      />

      {/* Main App Canvas */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        
        {/* Success Alert Banner on New Complaint Submission */}
        {submittedTicketNo && (
          <div className="bg-slate-900 text-white p-5 border-l-4 border-l-emerald-500 border border-slate-800 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-emerald-500 text-slate-950 flex items-center justify-center font-bold shrink-0">
                <CheckCircle2 className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-tight text-white">Complaint Indexed in AI Audit System</h3>
                  <span className="text-xs font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/40 px-2 py-0.5">
                    Ticket #{submittedTicketNo}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-mono mt-0.5">
                  Your road defect report has been evaluated by the neural vision model and initiated the 5-stage automated AI audit workflow.
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setActiveTab("ledger");
              }}
              className="self-start sm:self-auto px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              View in AI Audit System <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Tab 1: File Complaint & AI Analysis */}
        {activeTab === "complaint" && (
          <div>
            {isLoadingRoads || !selectedRoad ? (
              <div className="p-12 text-center text-slate-500 font-mono text-xs uppercase">
                Loading Road Infrastructure Database...
              </div>
            ) : (
              <ComplaintForm
                roads={roads}
                selectedRoad={selectedRoad}
                onOpenQrModal={() => setIsQrModalOpen(true)}
                onSubmitSuccess={handleSubmitSuccess}
              />
            )}
          </div>
        )}

        {/* Tab 2: Government Dashboard */}
        {activeTab === "government" && (
          <GovernmentDashboard isAdmin={isAdmin} onAuthChange={setIsAdmin} />
        )}

        {/* Tab 3: Contractor Portal */}
        {activeTab === "contractor" && (
          <ContractorDashboard />
        )}

        {/* Tab 4: Low-Latency AI Audit System Ledger (Govt Admin Only) */}
        {activeTab === "ledger" && (
          <AuditLedger
            highlightTicketNo={submittedTicketNo}
            isAdmin={isAdmin}
            onAuthChange={setIsAdmin}
          />
        )}

      </main>

      {/* QR Code Scanner Modal */}
      <QrScannerModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        roads={roads}
        onSelectRoad={handleSelectRoad}
      />

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-center text-xs space-y-2 mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-slate-400 uppercase text-[11px] font-mono tracking-wider">
            © {new Date().getFullYear()} <strong className="text-emerald-400">RoadWatch AI</strong> • QR Road Audit & Governance System
          </p>
        </div>
      </footer>

    </div>
  );
}
