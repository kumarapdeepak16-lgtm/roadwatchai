import React, { useState, useRef, useEffect } from "react";
import { RoadRecord } from "../types";
import { QrCode, Camera, X, Sparkles, MapPin, HardHat, RefreshCw, Calendar, Ruler, ShieldCheck, ShieldAlert, Phone, Mail, UserCheck } from "lucide-react";

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  roads: RoadRecord[];
  onSelectRoad: (road: RoadRecord) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  roads,
  onSelectRoad
}) => {
  const [activeMode, setActiveMode] = useState<"preset" | "camera">("preset");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [previewRoad, setPreviewRoad] = useState<RoadRecord | null>(null);
  const [showAdminContact, setShowAdminContact] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (isOpen && activeMode === "camera") {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, activeMode]);

  const startCamera = async () => {
    setCameraError(null);
    setIsScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError("Camera permission denied or unavailable. Please select from the QR presets below.");
      setIsScanning(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsScanning(false);
  };

  const handleSimulateScan = (road: RoadRecord) => {
    stopCamera();
    onSelectRoad(road);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
              <QrCode className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h3 className="text-base font-bold uppercase tracking-tight">Road Contractor QR Scanner & Asset Payload</h3>
              <p className="text-xs text-slate-400 font-mono">Unique Road Identity • Warranty Verification • Public Ledger</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex gap-2">
          <button
            onClick={() => setActiveMode("preset")}
            className={`flex-1 py-2 px-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeMode === "preset"
                ? "bg-slate-900 text-emerald-400 border border-slate-800"
                : "bg-white text-slate-600 hover:bg-slate-200 border border-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Road QR Presets
          </button>
          <button
            onClick={() => setActiveMode("camera")}
            className={`flex-1 py-2 px-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeMode === "camera"
                ? "bg-slate-900 text-emerald-400 border border-slate-800"
                : "bg-white text-slate-600 hover:bg-slate-200 border border-slate-200"
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Live Device Camera
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 max-h-[70vh] overflow-y-auto space-y-4">
          {activeMode === "preset" ? (
            <div className="space-y-4">
              <p className="text-xs text-slate-600 font-medium">
                Select a road QR asset to view complete contractor payload metadata or auto-fill the complaint form:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {roads.map(road => (
                  <div
                    key={road.id}
                    className="p-4 border border-slate-200 hover:border-emerald-500 bg-white hover:bg-emerald-50/20 shadow-sm transition-all group relative overflow-hidden flex flex-col justify-between space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      {/* Visual QR Thumbnail */}
                      <div className="w-16 h-16 shrink-0 bg-slate-900 p-1.5 flex flex-col items-center justify-center text-emerald-400 border border-slate-800">
                        <QrCode className="w-8 h-8" />
                        <span className="text-[9px] font-mono text-slate-300 font-bold mt-0.5 truncate w-full text-center">
                          {road.id}
                        </span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 uppercase">
                          {road.roadType}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 mt-1 truncate">
                          {road.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3 h-3 shrink-0 text-slate-400" />
                          {road.area || road.section}, {road.district}
                        </p>
                        <p className="text-[11px] text-slate-600 font-medium flex items-center gap-1 mt-1 truncate">
                          <HardHat className="w-3 h-3 text-slate-400" />
                          Contractor: <strong className="text-slate-800">{road.contractorCompany}</strong>
                        </p>
                      </div>
                    </div>

                    {/* QR Payload Breakdown */}
                    <div className="bg-slate-50 p-2.5 border border-slate-200 text-[10px] font-mono space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-400">QR ID:</span>
                        <span className="font-bold text-slate-800">{road.qrCodeId}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">State / District:</span>
                        <span className="text-slate-800">{road.state} / {road.district}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Construction Date / Age:</span>
                        <span className="text-slate-800">{road.constructionDate} ({road.roadAgeText})</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Warranty Period:</span>
                        <span className="text-emerald-700 font-bold">{road.warrantyYears} Years Active</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Road Length / Type:</span>
                        <span className="text-slate-800">{road.lengthKm} KM ({road.roadType})</span>
                      </div>

                      {showAdminContact && (
                        <div className="mt-2 pt-2 border-t border-slate-200 text-blue-700 font-sans space-y-0.5">
                          <p><strong>Lead Engineer:</strong> {road.contractorName}</p>
                          <p><strong>Phone:</strong> {road.contractorPhone}</p>
                          <p><strong>Email:</strong> {road.contractorEmail}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAdminContact(!showAdminContact)}
                        className="text-[10px] font-mono text-slate-500 hover:text-slate-800 underline cursor-pointer"
                      >
                        {showAdminContact ? "Hide Admin Contacts" : "Show Admin Contacts"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSimulateScan(road)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                      >
                        Auto-Fill Complaint
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Camera Mode */
            <div className="space-y-4 text-center">
              {cameraError ? (
                <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 text-xs space-y-2">
                  <p className="font-bold">{cameraError}</p>
                  <button
                    onClick={() => setActiveMode("preset")}
                    className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider hover:bg-emerald-700"
                  >
                    Switch to Quick QR Presets
                  </button>
                </div>
              ) : (
                <div className="relative overflow-hidden bg-slate-950 aspect-video flex items-center justify-center border-2 border-dashed border-emerald-500/50">
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                  />
                  
                  {/* Scanner Visual Reticle */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-48 h-48 border-2 border-emerald-400 animate-pulse flex items-center justify-center bg-emerald-500/10">
                      <div className="w-full h-0.5 bg-emerald-400 shadow-[0_0_12px_#10b981] animate-bounce" />
                    </div>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 text-white text-xs py-1.5 px-3 flex items-center justify-between border border-slate-700">
                    <span className="flex items-center gap-1.5 font-mono text-[11px]">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                      Scanning for Road QR Code...
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">Position QR inside box</span>
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-500">
                Position your camera over the physical road sign QR code.
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
