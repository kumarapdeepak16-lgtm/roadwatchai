import React, { useState, useEffect, useRef } from "react";
import { RoadRecord, RoadComplaint, RepairVerificationResult } from "../types";
import { 
  HardHat, CheckCircle2, Clock, Wrench, ShieldCheck, ShieldAlert, 
  AlertTriangle, Send, RefreshCw, Building, MapPin, Globe, UserCheck, Award, Layers,
  Sparkles, Camera, Upload, Eye, Check, AlertCircle, FileText, CheckCircle
} from "lucide-react";

export interface ContractorProfileData {
  companyName: string;
  leadName: string;
  designation: string;
  headquarters: string;
  registeredStates: string[];
  builtCities: string[];
  majorProjects: string[];
  licenseNo: string;
  establishedYear: number;
}

export const CONTRACTOR_PROFILES: Record<string, ContractorProfileData> = {
  "Larsen & Toubro Infrastructure Ltd": {
    companyName: "Larsen & Toubro Infrastructure Ltd",
    leadName: "S. N. Subrahmanyan / M. V. Satish",
    designation: "Managing Director & Executive VP (Infrastructure)",
    headquarters: "L&T House, Ballard Estate, Mumbai, Maharashtra - 400001",
    registeredStates: ["Maharashtra", "Gujarat", "Uttar Pradesh", "Delhi NCR", "Telangana", "Tamil Nadu"],
    builtCities: ["Mumbai", "Noida", "Greater Noida", "Ahmedabad", "Surat", "New Delhi", "Hyderabad", "Chennai"],
    majorProjects: ["Delhi-Mumbai Expressway (Pkg 4)", "Mumbai Coastal Road Highway", "Ahmedabad-Vadodara Expressway", "Hyderabad Metro Urban Corridors"],
    licenseNo: "NHAI-HQ-2019-LNT01",
    establishedYear: 1938
  },
  "Dilip Buildcon Limited": {
    companyName: "Dilip Buildcon Limited",
    leadName: "Dilip Suryavanshi",
    designation: "Chairman & Managing Director",
    headquarters: "Plot 5, Chuna Bhatti, Kolar Road, Bhopal, Madhya Pradesh - 462016",
    registeredStates: ["Madhya Pradesh", "Uttar Pradesh", "Rajasthan", "Maharashtra", "Karnataka", "Andhra Pradesh"],
    builtCities: ["Bhopal", "Indore", "Gwalior", "Lucknow", "Varanasi", "Jaipur", "Nagpur", "Vijayawada"],
    majorProjects: ["Bhopal-Indore Smart Corridor", "Bundelkhand Expressway", "Gorakhpur Link Expressway", "Nagpur Outer Ring Road"],
    licenseNo: "NHAI-HQ-2020-DBL08",
    establishedYear: 1987
  },
  "PNC Infratech Limited": {
    companyName: "PNC Infratech Limited",
    leadName: "Pradeep Kumar Jain",
    designation: "Chairman & Managing Director",
    headquarters: "PNC Tower, 3/8-A, Agra-Delhi Bypass Road, Agra, Uttar Pradesh - 282007",
    registeredStates: ["Uttar Pradesh", "Haryana", "Rajasthan", "Bihar", "Madhya Pradesh"],
    builtCities: ["Agra", "Lucknow", "Kanpur", "Meerut", "Patna", "Faridabad", "Gurugram"],
    majorProjects: ["Agra-Lucknow Expressway (Sector 8)", "Purvanchal Expressway", "Delhi-Vadodara Expressway Packages", "Meerut Expressway Corridor"],
    licenseNo: "UPPWD-HQ-2018-PNC44",
    establishedYear: 1999
  },
  "KNR Constructions Limited": {
    companyName: "KNR Constructions Limited",
    leadName: "K. Narasimha Reddy",
    designation: "Managing Director",
    headquarters: "KNR House, 3rd Floor, Plot 114, Jubilee Hills, Hyderabad, Telangana - 500033",
    registeredStates: ["Telangana", "Andhra Pradesh", "Karnataka", "Tamil Nadu", "Kerala"],
    builtCities: ["Hyderabad", "Warangal", "Vijayawada", "Visakhapatnam", "Bengaluru", "Coimbatore", "Mangaluru"],
    majorProjects: ["Hyderabad Outer Ring Road (ORR Sec 3)", "Bengaluru-Mysuru Expressway", "NH-44 Hyderabad-Bengaluru Widening"],
    licenseNo: "NHAI-SZ-2021-KNR12",
    establishedYear: 1995
  },
  "IRB Infrastructure Developers Ltd": {
    companyName: "IRB Infrastructure Developers Ltd",
    leadName: "Virendra D. Mhaiskar",
    designation: "Chairman & Managing Director",
    headquarters: "IRB Complex, Chandivali Farm Road, Andheri (East), Mumbai, Maharashtra - 400072",
    registeredStates: ["Maharashtra", "Gujarat", "Rajasthan", "Punjab", "Goa"],
    builtCities: ["Mumbai", "Thane", "Pune", "Vadodara", "Surat", "Chittorgarh", "Amritsar", "Panaji"],
    majorProjects: ["Mumbai-Pune Expressway Corridor", "Vadodara-Mumbai NH-8 Expressway", "Ahmedabad-Vadodara Expressway BOT"],
    licenseNo: "NHAI-HQ-2017-IRB05",
    establishedYear: 1998
  },
  "GR Infraprojects Limited": {
    companyName: "GR Infraprojects Limited",
    leadName: "Vinod Kumar Agarwal",
    designation: "Chairman & Managing Director",
    headquarters: "GR House, Hiran Magri Sector 11, Udaipur, Rajasthan - 313002",
    registeredStates: ["Rajasthan", "Himachal Pradesh", "Uttar Pradesh", "Delhi NCR", "Maharashtra"],
    builtCities: ["Udaipur", "Jaipur", "Shimla", "Varanasi", "New Delhi", "Gurugram", "Thane"],
    majorProjects: ["Dwarka Expressway Urban Corridor", "Reasi-Katra Highway", "Trans-Haryana Expressway Packages"],
    licenseNo: "NHAI-NW-2021-GRI99",
    establishedYear: 1995
  }
};

const SAMPLE_REPAIR_PHOTOS = [
  {
    name: "Hot-Mix Bitumen Resurfaced (Pothole Sealed)",
    url: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?w=800&auto=format&fit=crop&q=80"
  },
  {
    name: "Heavy-Duty Compactor Asphalt Overlay",
    url: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?w=800&auto=format&fit=crop&q=80"
  },
  {
    name: "Reinforced Concrete Urban Pavement Patch",
    url: "https://images.unsplash.com/photo-1545459720-aac8509eb02c?w=800&auto=format&fit=crop&q=80"
  }
];

export const ContractorDashboard: React.FC = () => {
  const [selectedCompany, setSelectedCompany] = useState<string>("Larsen & Toubro Infrastructure Ltd");
  const [assignedRoads, setAssignedRoads] = useState<RoadRecord[]>([]);
  const [assignedComplaints, setAssignedComplaints] = useState<RoadComplaint[]>([]);
  const [loading, setLoading] = useState(true);

  // Repair Modal State
  const [repairTarget, setRepairTarget] = useState<RoadComplaint | null>(null);
  const [repairNotes, setRepairNotes] = useState("");
  const [repairProofUrl, setRepairProofUrl] = useState(SAMPLE_REPAIR_PHOTOS[0].url);
  const [isVerifyingAi, setIsVerifyingAi] = useState(false);
  const [aiVerificationResult, setAiVerificationResult] = useState<RepairVerificationResult | null>(null);
  const [isViewingAudit, setIsViewingAudit] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const COMPANIES = Object.keys(CONTRACTOR_PROFILES);
  const currentProfile = CONTRACTOR_PROFILES[selectedCompany] || CONTRACTOR_PROFILES["Larsen & Toubro Infrastructure Ltd"];

  const fetchContractorData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/contractor/dashboard?company=${encodeURIComponent(selectedCompany)}`);
      const data = await res.json();
      if (data.success) {
        setAssignedRoads(data.assignedRoads);
        setAssignedComplaints(data.assignedComplaints);
      }
    } catch (err) {
      console.error("Error fetching contractor dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContractorData();
  }, [selectedCompany]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRepairProofUrl(reader.result);
        setAiVerificationResult(null); // Reset until analyzed
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunAiVerification = async () => {
    if (!repairTarget) return;

    setIsVerifyingAi(true);
    try {
      const res = await fetch("/api/verify-repair", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ticketNo: repairTarget.ticketNo,
          complaintId: repairTarget.id,
          afterImageUrl: repairProofUrl,
          repairNotes: repairNotes || "Cold-mix asphalt patch repair and vibratory roller compaction executed on road surface.",
          contractorCompany: selectedCompany
        })
      });

      const data = await res.json();
      if (data.success && data.verification) {
        setAiVerificationResult(data.verification);
        fetchContractorData(); // Refresh underlying status
      }
    } catch (err) {
      console.error("Error verifying repair proof with AI:", err);
    } finally {
      setIsVerifyingAi(false);
    }
  };

  const openRepairModal = (complaint: RoadComplaint, viewOnly: boolean = false) => {
    setRepairTarget(complaint);
    setIsViewingAudit(viewOnly);
    setRepairNotes(complaint.repairNotes || "Resurfaced damaged patch with dense bituminous macadam and sealed edges.");
    setRepairProofUrl(complaint.repairProofUrl || SAMPLE_REPAIR_PHOTOS[0].url);
    setAiVerificationResult(complaint.repairVerification || null);
  };

  const closeRepairModal = () => {
    setRepairTarget(null);
    setAiVerificationResult(null);
    setIsViewingAudit(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Selector Bar */}
      <div className="bg-slate-900 text-white p-5 border border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 text-slate-950 font-black flex items-center justify-center shrink-0">
            <HardHat className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-white">Empaneled Contractor Portal</h2>
            <p className="text-xs text-slate-400 font-mono">Real National Infrastructure Builders & AI Repair Verification</p>
          </div>
        </div>

        {/* Contractor Switcher */}
        <div className="flex items-center gap-2 bg-slate-800 p-2 border border-slate-700 w-full sm:w-auto">
          <Building className="w-4 h-4 text-amber-400 shrink-0" />
          <select
            value={selectedCompany}
            onChange={(e) => setSelectedCompany(e.target.value)}
            className="bg-transparent text-xs text-white font-bold focus:outline-none cursor-pointer w-full"
          >
            {COMPANIES.map((comp, idx) => (
              <option key={idx} value={comp} className="bg-slate-900 text-white">
                {comp}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Real Contractor Profile Card */}
      <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-100 pb-3 gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-50 border border-amber-300 px-2 py-0.5">
                ESTD {currentProfile.establishedYear} • {currentProfile.licenseNo}
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5">
                NHAI Class-A Empaneled
              </span>
            </div>
            <h3 className="text-base font-black text-slate-900 uppercase tracking-tight mt-1">
              {currentProfile.companyName}
            </h3>
            <p className="text-xs text-slate-600 font-medium flex items-center gap-1.5 mt-0.5">
              <UserCheck className="w-3.5 h-3.5 text-amber-600" />
              Lead Executive: <strong className="text-slate-900">{currentProfile.leadName}</strong> ({currentProfile.designation})
            </p>
          </div>

          <div className="text-xs font-mono text-slate-500 bg-slate-50 p-2.5 border border-slate-200 rounded-none">
            <span className="text-[10px] text-slate-400 uppercase font-bold block mb-0.5">Corporate Headquarters</span>
            <span className="text-slate-800 font-bold flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
              {currentProfile.headquarters}
            </span>
          </div>
        </div>

        {/* Regional Footprint: States & Cities */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          
          <div className="p-3 bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Globe className="w-3.5 h-3.5 text-blue-600" /> Registered Active States
            </span>
            <div className="flex flex-wrap gap-1">
              {currentProfile.registeredStates.map((st, i) => (
                <span key={i} className="text-[10px] font-mono bg-white border border-slate-300 px-2 py-0.5 text-slate-800 font-bold">
                  {st}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Building className="w-3.5 h-3.5 text-emerald-600" /> Cities Built / Maintained
            </span>
            <div className="flex flex-wrap gap-1">
              {currentProfile.builtCities.map((ct, i) => (
                <span key={i} className="text-[10px] font-mono bg-emerald-50 border border-emerald-300 px-2 py-0.5 text-emerald-900 font-bold">
                  {ct}
                </span>
              ))}
            </div>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-600" /> Flagship Expressways & Highways Built
            </span>
            <div className="space-y-1">
              {currentProfile.majorProjects.map((prj, i) => (
                <div key={i} className="text-[11px] font-medium text-slate-800 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-amber-500 shrink-0"></span>
                  <span>{prj}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500 font-mono text-xs uppercase flex flex-col items-center justify-center space-y-3">
          <RefreshCw className="w-6 h-6 animate-spin text-amber-500" />
          <span>Loading Contractor Maintenance Ledger...</span>
        </div>
      ) : (
        <>
          {/* SECTION 1: Contractor KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Assigned Roads</span>
                <span className="text-2xl font-black text-slate-900 font-mono">{assignedRoads.length}</span>
              </div>
              <Building className="w-5 h-5 text-slate-400" />
            </div>

            <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Active Work Orders</span>
                <span className="text-2xl font-black text-amber-600 font-mono">
                  {assignedComplaints.filter(c => c.status !== "Resolved" && c.status !== "Closed").length}
                </span>
              </div>
              <Clock className="w-5 h-5 text-amber-500" />
            </div>

            <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Repairs Verified</span>
                <span className="text-2xl font-black text-emerald-600 font-mono">
                  {assignedComplaints.filter(c => c.status === "Resolved" || c.status === "Closed").length}
                </span>
              </div>
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>

            <div className="bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">AI Verification</span>
                <span className="text-xs font-bold font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-200 inline-block mt-1">
                  Vision Active
                </span>
              </div>
              <Sparkles className="w-5 h-5 text-emerald-600" />
            </div>
          </div>

          {/* SECTION 2: Assigned Road Assets */}
          <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Contractor Assigned Road Infrastructure Records
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {assignedRoads.length === 0 ? (
                <div className="col-span-2 p-8 text-center text-slate-500 font-mono text-xs border border-dashed border-slate-200">
                  No active assigned roads found for this contractor company. Select another firm from the dropdown to inspect assigned assets.
                </div>
              ) : (
                assignedRoads.map((road) => (
                  <div key={road.id} className="p-4 bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5">
                          {road.id} • {road.qrCodeId}
                        </span>
                        <h4 className="font-bold text-slate-900 mt-1">{road.name}</h4>
                        <p className="text-[11px] text-slate-500">{road.section} • {road.city}, {road.state}</p>
                      </div>
                      <span className="px-2 py-1 text-[10px] font-bold font-mono bg-white border border-slate-200 text-slate-700">
                        {road.roadType}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[10px] font-mono bg-white p-2.5 border border-slate-200">
                      <div>
                        <span className="text-slate-400 uppercase block">Constructed</span>
                        <strong className="text-slate-800">{road.constructionDate}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 uppercase block">Length</span>
                        <strong className="text-slate-800">{road.lengthKm} KM</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 uppercase block">Warranty</span>
                        <strong className="text-emerald-600">{road.warrantyYears} Years Active</strong>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SECTION 3: Assigned Complaints & Repair Actions */}
          <div className="bg-white border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-500" />
                Assigned Defects & AI Repair Verification Queue
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="py-2.5 px-3">Ticket & Location</th>
                    <th className="py-2.5 px-3">AI Defect Classification</th>
                    <th className="py-2.5 px-3">Severity Score</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Maintenance & AI Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {assignedComplaints.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-mono">
                        No active complaints assigned to {selectedCompany}.
                      </td>
                    </tr>
                  ) : (
                    assignedComplaints.map((c) => (
                      <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3">
                          <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-200 inline-block mb-1">
                            #{c.ticketNo}
                          </span>
                          <p className="font-bold text-slate-900">{c.roadName}</p>
                          <p className="text-[10px] text-slate-500">{c.roadLocation}</p>
                        </td>
                        <td className="py-3 px-3 font-bold text-slate-800">{c.damageType}</td>
                        <td className="py-3 px-3 font-mono">
                          <span className={`px-2 py-0.5 text-xs font-bold ${
                            c.severityScore >= 8 ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"
                          }`}>
                            Score: {c.severityScore}/10
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-1 text-[10px] font-bold uppercase font-mono ${
                            c.status === "Resolved" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          {c.status === "Resolved" ? (
                            <button
                              onClick={() => openRepairModal(c, true)}
                              className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold uppercase text-xs border border-emerald-300 transition-colors cursor-pointer inline-flex items-center gap-1"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> View AI Comparison
                            </button>
                          ) : (
                            <button
                              onClick={() => openRepairModal(c, false)}
                              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold uppercase text-xs transition-colors cursor-pointer inline-flex items-center gap-1 shadow-sm"
                            >
                              <Wrench className="w-3.5 h-3.5" /> Submit Repair & Verify
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* BEFORE / AFTER AI REPAIR VERIFICATION MODAL */}
      {repairTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-300 w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-amber-500 text-slate-950 flex items-center justify-center font-bold">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold uppercase tracking-tight text-white">
                      AI Vision Repair Verification & Side-by-Side Comparison
                    </h3>
                    <span className="text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-500/40 px-2 py-0.5">
                      Ticket #{repairTarget.ticketNo}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    {repairTarget.roadName} • {repairTarget.roadLocation}
                  </p>
                </div>
              </div>
              <button
                onClick={closeRepairModal}
                className="text-slate-400 hover:text-white font-mono text-xl font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-xs">
              
              {/* SECTION: Side-by-Side Before / After View */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">
                    Visual Evidence: Citizen Report (Before) vs Contractor Proof (After)
                  </span>
                  {aiVerificationResult && (
                    <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-900 border border-emerald-300 px-2 py-0.5">
                      Verdict: {aiVerificationResult.verdict} ({aiVerificationResult.confidence}%)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Before Box */}
                  <div className="border border-slate-300 bg-slate-50 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-red-800 bg-red-100 border border-red-300 px-2 py-0.5 uppercase">
                        Before: Citizen Defect Photo
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {repairTarget.damageType} (Sev {repairTarget.severityScore}/10)
                      </span>
                    </div>
                    <div className="aspect-video bg-slate-900 overflow-hidden border border-slate-200">
                      <img
                        src={repairTarget.imageUrl}
                        alt="Before Defect"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-[11px] text-slate-600 font-sans italic bg-white p-2 border border-slate-200">
                      &quot;{repairTarget.aiAnalysisSummary}&quot;
                    </p>
                  </div>

                  {/* After Box */}
                  <div className="border border-slate-300 bg-slate-50 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 uppercase">
                        After: Contractor Resurfaced Proof
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        Pavement Restored
                      </span>
                    </div>
                    <div className="aspect-video bg-slate-900 overflow-hidden border border-slate-200 relative group">
                      <img
                        src={repairProofUrl}
                        alt="After Repair Proof"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {!isViewingAudit && (
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="file"
                            ref={fileInputRef}
                            accept="image/*"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex-1 py-1.5 px-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold uppercase text-[10px] flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5" /> Upload Repair Photo
                          </button>
                        </div>

                        {/* Sample Quick Selector */}
                        <div className="text-[10px] text-slate-500 font-mono">
                          <span>Or select verified sample repair imagery:</span>
                          <div className="grid grid-cols-3 gap-1 mt-1">
                            {SAMPLE_REPAIR_PHOTOS.map((s, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  setRepairProofUrl(s.url);
                                  setAiVerificationResult(null);
                                }}
                                className={`text-[9px] p-1 text-left border truncate font-bold ${
                                  repairProofUrl === s.url
                                    ? "bg-amber-100 border-amber-500 text-amber-900"
                                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-100"
                                }`}
                              >
                                Sample {idx + 1}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                </div>
              </div>

              {/* Contractor Notes Input (if not viewing audit) */}
              {!isViewingAudit && (
                <div className="space-y-1">
                  <label className="block text-[10px] text-slate-500 uppercase font-bold font-mono">
                    Contractor Engineering Notes & Execution Details
                  </label>
                  <textarea
                    rows={2}
                    value={repairNotes}
                    onChange={(e) => setRepairNotes(e.target.value)}
                    placeholder="e.g. Cut edges square, applied tack coat, laid 50mm hot-mix asphalt (HMA), compacted to 98% laboratory density."
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 font-medium text-slate-800 focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              )}

              {/* AI Verification Results Panel */}
              {aiVerificationResult && (
                <div className="bg-slate-950 text-white p-4 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                        AI Vision Verification Result
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 border border-emerald-500/40">
                      Verified by {aiVerificationResult.verifiedBy}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                    <div className="p-2.5 bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase block">Remediation Status</span>
                      <strong className="text-emerald-400 text-sm">
                        {aiVerificationResult.defectResolved ? "DEFECT RESOLVED" : "INCOMPLETE"}
                      </strong>
                    </div>
                    <div className="p-2.5 bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase block">Pavement Quality Rating</span>
                      <strong className="text-white text-sm">
                        {aiVerificationResult.surfaceQualityScore} / 10 (Smooth Bitumen)
                      </strong>
                    </div>
                    <div className="p-2.5 bg-slate-900 border border-slate-800">
                      <span className="text-[10px] text-slate-400 uppercase block">Warranty Penalty Status</span>
                      <strong className="text-emerald-400 text-sm">
                        {aiVerificationResult.waivePenaltyEligible ? "PENALTY CLEARED" : "UNDER AUDIT"}
                      </strong>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 font-sans italic bg-slate-900 p-2.5 border-l-2 border-l-emerald-500">
                    &quot;{aiVerificationResult.comparisonSummary}&quot;
                  </p>
                </div>
              )}

            </div>

            {/* Modal Footer Controls */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-[10px] font-mono text-slate-500">
                Immutable record logged in National Road Audit Ledger upon verification.
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={closeRepairModal}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold uppercase text-xs hover:bg-slate-100 cursor-pointer"
                >
                  Close
                </button>

                {!isViewingAudit && (
                  <button
                    type="button"
                    onClick={handleRunAiVerification}
                    disabled={isVerifyingAi}
                    className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase text-xs flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
                  >
                    {isVerifyingAi ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Running AI Vision Analysis...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Run AI Comparison & Finalize Repair</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

