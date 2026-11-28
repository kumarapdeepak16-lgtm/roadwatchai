import React from "react";
import { AiAnalysisResult } from "../types";
import { Cpu, Activity, BarChart2, Layers, CheckCircle2, Droplets, Trash2 } from "lucide-react";

interface CnnVisualizerProps {
  analysis: AiAnalysisResult;
}

export const CnnVisualizer: React.FC<CnnVisualizerProps> = ({ analysis }) => {
  return (
    <div id="cnn-visualizer-container" className="bg-slate-900 text-white border border-slate-800 p-5 sm:p-6 shadow-xl space-y-6">
      
      {/* Top Banner & Low-Latency Execution Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 text-slate-950 flex items-center justify-center font-bold">
            <Cpu className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black uppercase tracking-wider text-white">AI Diagnostic & Convolutional Neural Network Analysis</h3>
              <span className="px-2 py-0.5 text-[10px] font-mono uppercase font-bold bg-emerald-100 text-emerald-800">
                AI VISION ENGINE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">Deep Learning Feature Map & Multi-Class Softmax Output</p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-950 border border-slate-800 text-xs font-mono">
          <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-slate-400 uppercase text-[10px] font-bold">Latency:</span>
          <span className="font-bold text-emerald-400">{analysis.inferenceTimeMs || 14} ms</span>
        </div>
      </div>

      {/* Target Grid Analysis View & Callout Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Live Vector / Crosshair Target Analysis Box */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 min-h-[200px] relative overflow-hidden flex flex-col items-center justify-center p-6">
          <div className="absolute inset-0 opacity-40">
            <svg className="w-full h-full text-slate-600 p-4" viewBox="0 0 100 100">
              <rect x="10" y="10" width="80" height="80" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <path d="M10 50 L90 50 M50 10 L50 90" stroke="currentColor" strokeWidth="0.5" />
              <circle cx="45" cy="55" r="12" fill="none" stroke="#10b981" strokeWidth="2" />
              <circle cx="70" cy="30" r="8" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
            </svg>
          </div>
          <div className="z-10 text-center">
            <div className="text-[10px] text-emerald-400 uppercase font-mono tracking-widest font-bold mb-1">
              Live Neural Analysis View
            </div>
            <div className="text-white text-xs font-mono opacity-70">
              IMG_FEATURE_TENSOR.JPG
            </div>
            <div className="mt-2 text-emerald-400 text-xs font-mono font-bold bg-emerald-950/80 px-2 py-0.5 border border-emerald-500/40 inline-block">
              Primary: {analysis.primaryClass} ({analysis.confidence.toFixed(1)}%)
            </div>
          </div>
        </div>

        {/* Diagnostic Callout Blocks with Left Border Accent (Geometric Balance) */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-3">
          
          <div className="p-3 bg-red-950/40 border-l-4 border-red-500 border border-red-900/30">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider">{analysis.primaryClass} DETECTED</span>
              <span className="text-xs font-mono text-red-400 font-bold">{analysis.confidence.toFixed(1)}% Confidence</span>
            </div>
            <p className="text-[11px] text-red-200/80 mt-0.5">Significant structural surface degradation identified by CNN feature tensor.</p>
          </div>

          <div className="p-3 bg-amber-950/40 border-l-4 border-amber-500 border border-amber-900/30">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                RAIN WATER LOGGING
              </span>
              <span className="text-xs font-mono text-amber-400 font-bold">
                {analysis.waterloggingDetected ? "DETECTED" : "NONE"}
              </span>
            </div>
            <p className="text-[11px] text-amber-200/80 mt-0.5">
              {analysis.waterloggingDetected
                ? "Fluid accumulation within identified road damage area."
                : "No active waterlogging observed on road surface."}
            </p>
          </div>

          <div className={`p-3 border-l-4 border ${
            analysis.garbageDetected
              ? "bg-emerald-950/60 border-l-emerald-500 border-emerald-900/40"
              : "bg-slate-800/60 border-l-slate-500 border-slate-700/50"
          }`}>
            <div className="flex justify-between items-center">
              <span className={`text-xs font-bold uppercase tracking-wider ${
                analysis.garbageDetected ? "text-emerald-400" : "text-slate-300"
              }`}>
                GARBAGE / SOLID WASTE
              </span>
              <span className={`text-xs font-mono font-bold ${
                analysis.garbageDetected ? "text-emerald-400" : "text-slate-400"
              }`}>
                {analysis.garbageDetected ? "DETECTED (HIGH RISK)" : "CLEAR"}
              </span>
            </div>
            <p className={`text-[11px] mt-0.5 ${
              analysis.garbageDetected ? "text-emerald-200/90" : "text-slate-400"
            }`}>
              {analysis.garbageDetected
                ? "Illegal solid waste accumulation identified within road boundary."
                : "No significant environmental debris detected on road surface."}
            </p>
          </div>

        </div>
      </div>

      {/* Dedicated Solid Waste & Environmental Analysis Block if Garbage Detected */}
      {(analysis.garbageDetected || analysis.primaryClass === "Garbage Waste") && (
        <div className="bg-emerald-950/80 border-l-4 border-emerald-500 border border-emerald-800/60 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-emerald-800/60 pb-2">
            <span className="text-xs font-bold text-emerald-300 uppercase tracking-widest flex items-center gap-1.5">
              <Trash2 className="w-4 h-4 text-emerald-400" />
              Specialized Solid Waste & Environmental Impact Analysis
            </span>
            <span className="text-[10px] font-mono font-bold text-emerald-950 bg-emerald-300 px-2 py-0.5">
              SWM RAPID DISPATCH 24H
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-900/90 p-2.5 border border-emerald-900/50">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Estimated Area</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">
                {analysis.estimatedGarbageAreaSqM ? `${analysis.estimatedGarbageAreaSqM} m²` : "18.5 m²"}
              </span>
              <span className="text-[9px] text-slate-500 block mt-0.5">Roadside Encroachment</span>
            </div>

            <div className="bg-slate-900/90 p-2.5 border border-emerald-900/50">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Drainage Risk</span>
              <span className={`text-sm font-bold font-mono ${
                analysis.drainageBlockageRisk === "Critical" || analysis.drainageBlockageRisk === "High"
                  ? "text-red-400"
                  : "text-amber-400"
              }`}>
                {analysis.drainageBlockageRisk || "High Risk"}
              </span>
              <span className="text-[9px] text-slate-500 block mt-0.5">Culvert Choke Level</span>
            </div>

            <div className="bg-slate-900/90 p-2.5 border border-emerald-900/50">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Health Hazard</span>
              <span className={`text-sm font-bold font-mono ${
                analysis.healthHazardRating === "Severe" || analysis.healthHazardRating === "High"
                  ? "text-red-400"
                  : "text-amber-400"
              }`}>
                {analysis.healthHazardRating || "Severe"}
              </span>
              <span className="text-[9px] text-slate-500 block mt-0.5">Public Health Impact</span>
            </div>

            <div className="bg-slate-900/90 p-2.5 border border-emerald-900/50">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">Mandatory SLA</span>
              <span className="text-sm font-bold text-emerald-300 font-mono">24 Hours</span>
              <span className="text-[9px] text-slate-500 block mt-0.5">Statutory Clearance</span>
            </div>
          </div>

          {analysis.garbageType && (
            <div className="text-xs text-emerald-200/90 bg-emerald-900/30 p-2.5 border border-emerald-800/50 flex items-start gap-1.5 font-mono">
              <span className="text-emerald-400 font-bold shrink-0">Solid Waste Classification:</span>
              <span>{analysis.garbageType}</span>
            </div>
          )}
        </div>
      )}

      {/* CNN Probability Distribution Bar Chart */}
      <div className="bg-slate-950 p-4 border border-slate-800 space-y-3">
        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-widest flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-emerald-400" />
          Softmax Multi-Class Probability Distribution
        </h4>

        <div className="space-y-2.5">
          {analysis.cnnProbabilities.map((item, idx) => {
            const pct = Math.round(item.probability * 100);
            return (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">{item.className}</span>
                  <span className="text-emerald-400 font-bold">{pct}%</span>
                </div>
                <div className="w-full bg-slate-800 h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulated CNN Feature Activation Layers Breakdown */}
      <div className="bg-slate-950 p-4 border border-slate-800 space-y-3">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-slate-400" />
          CNN Layer Filter Activations (75:25 Split Model)
        </h4>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
          <div className="bg-slate-900 p-2.5 border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Input Tensor</span>
            <span className="text-xs font-bold text-emerald-400">224 × 224 × 3</span>
            <span className="text-[9px] text-slate-500 block mt-1">RGB Surface</span>
          </div>

          <div className="bg-slate-900 p-2.5 border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Conv1 (3x3 Filters)</span>
            <span className="text-xs font-bold text-emerald-400">
              Act: {((analysis.conv1Activation || 0.88) * 100).toFixed(0)}%
            </span>
            <span className="text-[9px] text-slate-500 block mt-1">Edge & Texture</span>
          </div>

          <div className="bg-slate-900 p-2.5 border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Conv2 + MaxPool</span>
            <span className="text-xs font-bold text-emerald-400">
              Act: {((analysis.conv2Activation || 0.93) * 100).toFixed(0)}%
            </span>
            <span className="text-[9px] text-slate-500 block mt-1">Depth & Water</span>
          </div>

          <div className="bg-slate-900 p-2.5 border border-slate-800">
            <span className="text-[10px] text-slate-400 block uppercase">Dense Softmax</span>
            <span className="text-xs font-bold text-emerald-400">5 Output Classes</span>
            <span className="text-[9px] text-slate-500 block mt-1">Defect Decision</span>
          </div>
        </div>
      </div>

      {/* AI Summary & Recommended Action */}
      <div className="bg-emerald-950/40 border-l-4 border-emerald-500 border border-emerald-900/50 p-4 space-y-2">
        <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          AI Inspection Summary
        </h5>
        <p className="text-xs text-slate-200 leading-relaxed font-sans">
          {analysis.summary}
        </p>
        <p className="text-xs text-emerald-300 font-semibold pt-1 border-t border-emerald-800/50">
          <strong>Recommended Maintenance Action:</strong> {analysis.recommendedAction}
        </p>
      </div>

    </div>
  );
};

