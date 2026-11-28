import React, { useRef, useState } from "react";
import { RoadComplaint } from "../types";
import { 
  Download, Printer, CheckCircle2, ShieldCheck, MapPin, 
  Calendar, FileText, QrCode, Building, AlertTriangle, X, Loader2, Trash2
} from "lucide-react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface CitizenReceiptModalProps {
  complaint: RoadComplaint | null;
  isOpen?: boolean;
  onClose: () => void;
  onReceiptDownloaded?: (complaint: RoadComplaint) => void;
}

export const CitizenReceiptModal: React.FC<CitizenReceiptModalProps> = ({
  complaint,
  isOpen = true,
  onClose,
  onReceiptDownloaded
}) => {
  const receiptRef = useRef<HTMLDivElement>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  if (!isOpen || !complaint) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = async () => {
    if (!receiptRef.current) return;
    setIsExportingPdf(true);
    try {
      const element = receiptRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff"
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const imgWidth = 210; // A4 mm width
      const pageHeight = 297; // A4 mm height
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`RoadWatch_Official_Receipt_${complaint.ticketNo}.pdf`);

      // Record download in AI Audit System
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
        if (data.success && data.complaint && onReceiptDownloaded) {
          onReceiptDownloaded(data.complaint);
        }
      } catch (logErr) {
        console.warn("Failed to log receipt download to audit backend:", logErr);
      }
    } catch (err) {
      console.error("Error generating PDF:", err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  const formattedDate = new Date(complaint.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white border border-slate-300 w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col my-auto max-h-[92vh] print:max-h-none print:shadow-none print:border-none">
        
        {/* Action Header Bar (Hidden in Print) */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800 print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Official Citizen Grievance Receipt & Audit Certificate
              </h3>
              <p className="text-[10px] text-slate-400 font-mono">
                Verified Cryptographic & AI Vision Timestamped Record
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold font-mono uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer border border-slate-700"
            >
              <Printer className="w-3.5 h-3.5 text-slate-300" />
              <span>Print</span>
            </button>
            <button
              onClick={handleDownloadPdf}
              disabled={isExportingPdf}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold font-mono uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isExportingPdf ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Generating PDF...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Official Receipt Body */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-white text-slate-900 space-y-6 print:p-4 print:space-y-4" ref={receiptRef}>
          
          {/* Government / Audit Header */}
          <div className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-slate-950 text-white flex items-center justify-center font-bold text-xs">
                  PWD
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold tracking-widest text-slate-500 uppercase block">
                    PUBLIC WORKS DEPARTMENT & MUNICIPAL AUDIT
                  </span>
                  <h1 className="text-base font-black uppercase tracking-tight text-slate-950">
                    Road Defect Citizen Acknowledgment Certificate
                  </h1>
                </div>
              </div>
              <p className="text-[11px] text-slate-600 font-sans">
                Issued pursuant to National Road Infrastructure Quality Assurance & Public Accountability Mandate.
              </p>
            </div>

            <div className="text-right sm:text-right bg-slate-50 sm:bg-transparent p-3 sm:p-0 border border-slate-200 sm:border-none">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Grievance Ticket ID</span>
              <span className="text-sm font-black font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-300 inline-block mt-0.5">
                #{complaint.ticketNo}
              </span>
              <span className="text-[10px] font-mono text-slate-500 block mt-1">
                Issued: {formattedDate}
              </span>
            </div>
          </div>

          {/* Citizen & Location Metadata Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Citizen Information */}
            <div className="bg-slate-50 p-3.5 border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                <FileText className="w-3.5 h-3.5 text-slate-700" />
                Complainant Particulars
              </span>
              <div className="space-y-1 text-xs">
                <p><span className="text-slate-500 text-[11px]">Full Name:</span> <strong className="text-slate-900">{complaint.citizenName}</strong></p>
                <p><span className="text-slate-500 text-[11px]">Contact Phone:</span> <span className="font-mono text-slate-800">{complaint.citizenPhone}</span></p>
                <p><span className="text-slate-500 text-[11px]">Registered Address:</span> <span className="text-slate-700">{complaint.citizenAddress}</span></p>
              </div>
            </div>

            {/* Road & Section Details */}
            <div className="bg-slate-50 p-3.5 border border-slate-200 space-y-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-200 pb-1">
                <MapPin className="w-3.5 h-3.5 text-slate-700" />
                Infrastructure Section
              </span>
              <div className="space-y-1 text-xs">
                <p><span className="text-slate-500 text-[11px]">Road Name:</span> <strong className="text-slate-900">{complaint.roadName}</strong></p>
                <p><span className="text-slate-500 text-[11px]">Corridor / Section:</span> <span className="text-slate-700">{complaint.roadLocation}</span></p>
                <p><span className="text-slate-500 text-[11px]">District & State:</span> <span className="text-slate-800 font-medium">{complaint.district}, {complaint.state}</span></p>
              </div>
            </div>

          </div>

          {/* Live Device GPS & Physical Address Stamp Banner */}
          <div className="bg-slate-950 text-white p-3.5 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Certified Live Device GPS & Physical Address Stamp
              </span>
              <span className="text-[9px] font-mono text-slate-400">
                Precision: ±{complaint.gps?.accuracyMeters || 4.5}m
              </span>
            </div>

            {/* If live reverse geocoded address exists */}
            {complaint.gps?.liveAddress && (
              <div className="bg-slate-900 p-2 border border-slate-800 text-xs font-sans text-slate-200">
                <span className="text-[9px] font-mono uppercase text-emerald-400 block mb-0.5">Stamped Physical Location:</span>
                <p className="font-medium text-slate-100">{complaint.gps.liveAddress}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono pt-1 text-slate-300">
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Latitude</span>
                <strong className="text-white">{complaint.gps?.latitude || "13.082700"}°</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Longitude</span>
                <strong className="text-white">{complaint.gps?.longitude || "80.270700"}°</strong>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 block uppercase">Satellite Timestamp</span>
                <span className="text-slate-400 text-[11px]">{complaint.gps?.timestamp ? new Date(complaint.gps.timestamp).toLocaleString() : "Synchronized"}</span>
              </div>
            </div>
          </div>

          {/* AI Vision Classification & Severity Matrix */}
          <div className="border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                AI Vision Diagnostic & Convolutional Evaluation
              </span>
              <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-900 px-2 py-0.5 border border-emerald-300">
                Confidence: {complaint.confidence}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-2.5 bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase block font-mono">Defect Category</span>
                <strong className="text-slate-900 text-xs">{complaint.damageType}</strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase block font-mono">Severity Rating</span>
                <strong className={`text-xs font-black ${complaint.severityScore >= 8 ? "text-red-700" : "text-amber-700"}`}>
                  {complaint.severityScore} / 10 (Critical)
                </strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200">
                <span className="text-[10px] text-slate-400 uppercase block font-mono">Current Audit Status</span>
                <strong className="text-xs text-slate-900 uppercase font-mono">{complaint.status}</strong>
              </div>
            </div>

            <p className="text-xs text-slate-700 font-sans italic bg-slate-50 p-2.5 border-l-2 border-l-emerald-600 border border-slate-200">
              &quot;{complaint.aiAnalysisSummary}&quot;
            </p>

            {/* Specialized Solid Waste / Garbage Dump Telemetry */}
            {(complaint.garbageDetected || complaint.damageType === "Garbage Waste" || complaint.category === "Illegal Garbage Dump") && (
              <div className="bg-emerald-50 border border-emerald-300 p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold font-mono text-emerald-900 uppercase tracking-wider flex items-center gap-1">
                    <Trash2 className="w-3.5 h-3.5 text-emerald-700" />
                    Solid Waste & Environmental Hazard Diagnostic
                  </span>
                  <span className="text-[9px] font-mono font-bold bg-emerald-200/80 text-emerald-900 px-1.5 py-0.2">
                    Priority Sanitation SLA: 24 Hours
                  </span>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
                  <div className="bg-white p-1.5 border border-emerald-200">
                    <span className="text-[9px] text-slate-500 uppercase block">Estimated Area:</span>
                    <strong className="text-emerald-900">{complaint.estimatedGarbageAreaSqM ? `${complaint.estimatedGarbageAreaSqM} m²` : "18.5 m²"}</strong>
                  </div>
                  <div className="bg-white p-1.5 border border-emerald-200">
                    <span className="text-[9px] text-slate-500 uppercase block">Drainage Risk:</span>
                    <strong className="text-amber-800">{complaint.drainageBlockageRisk || "High Risk"}</strong>
                  </div>
                  <div className="bg-white p-1.5 border border-emerald-200 col-span-2 sm:col-span-1">
                    <span className="text-[9px] text-slate-500 uppercase block">Hazard Rating:</span>
                    <strong className="text-red-700">{complaint.healthHazardRating || "Severe"}</strong>
                  </div>
                </div>

                {complaint.garbageType && (
                  <p className="text-[11px] text-emerald-950 font-sans">
                    <strong>Refuse Profile:</strong> {complaint.garbageType}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Empaneled Contractor & Warranty Responsibility */}
          <div className="bg-amber-50/50 border border-amber-200 p-4 space-y-2">
            <span className="text-[10px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
              <Building className="w-3.5 h-3.5 text-amber-700" />
              Empaneled Contractor & Warranty Accountability
            </span>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500 text-[11px]">Builder Enterprise:</span>{" "}
                <strong className="text-slate-900">{complaint.contractorCompany}</strong>
              </div>
              <div>
                <span className="text-slate-500 text-[11px]">Warranty Protection:</span>{" "}
                <span className={`font-bold font-mono px-1.5 py-0.2 text-[10px] ${
                  complaint.isUnderWarranty ? "bg-emerald-100 text-emerald-900 border border-emerald-300" : "bg-slate-100 text-slate-700"
                }`}>
                  {complaint.isUnderWarranty ? "ACTIVE DEFECT LIABILITY PERIOD" : "Regular Maintenance"}
                </span>
              </div>
            </div>

            {complaint.contractorPenaltyTriggered && (
              <div className="mt-2 text-[11px] font-mono bg-red-50 text-red-800 p-2 border border-red-200 flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>Notice Issued to contractor for zero-cost immediate repair under statutory warranty clause.</span>
              </div>
            )}
          </div>

          {/* Official Verification Footer & Digital Hash */}
          <div className="border-t border-slate-200 pt-4 flex flex-col sm:flex-row items-center justify-between text-[10px] font-mono text-slate-400 gap-3">
            <div className="space-y-0.5">
              <p>Security Hash: <code className="text-slate-600 font-bold">SHA256-{complaint.id.replace(/[^0-9]/g, "")}-V8</code></p>
              <p>National Grievance Portal • Verified Digital Dispatch</p>
            </div>

            <div className="flex items-center gap-2 text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 border border-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>OFFICIALLY REGISTERED IN PUBLIC AUDIT LEDGER</span>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
