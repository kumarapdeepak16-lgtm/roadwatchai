import React from "react";
import { RoadRecord } from "../types";
import { HardHat, Calendar, Clock, ShieldCheck, ShieldAlert, DollarSign, MapPin, Phone, Mail, Building } from "lucide-react";

interface RoadContractorCardProps {
  road: RoadRecord;
  onRescanQr?: () => void;
}

export const RoadContractorCard: React.FC<RoadContractorCardProps> = ({ road, onRescanQr }) => {
  return (
    <div id={`road-card-${road.id}`} className="bg-white border border-slate-200 shadow-sm p-5 sm:p-6 transition-all">
      {/* Top Badge & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest font-mono">
              {road.roadType}
            </span>
            <span className="text-xs font-mono text-slate-500 font-semibold">ID: {road.id}</span>
            <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 border border-emerald-200 font-medium">
              QR: {road.qrCodeId}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight mt-1">
            {road.name}
          </h2>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 font-medium">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            {road.section}, {road.zone}, {road.city}
          </p>
        </div>
      </div>

      {/* Main Grid: Road Metrics & Contractor Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Left Column: Road Age & Warranty Info */}
        <div className="bg-slate-50 p-4 border border-slate-200 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-500" />
              Road Infrastructure Age
            </span>
            {road.isUnderWarranty ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 border border-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5" />
                Under Warranty
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 border border-amber-300">
                <ShieldAlert className="w-3.5 h-3.5" />
                Warranty Expired
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-bold">Construction Date</label>
              <div className="text-xs font-semibold text-slate-800 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                {road.constructionDate}
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-bold">Road Age</label>
              <div className="text-xl font-bold text-emerald-600 font-mono">
                {road.roadAgeText || "1.2 Yrs"}
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-bold">Warranty Period</label>
              <div className="text-xs font-semibold text-slate-800 mt-0.5">
                {road.warrantyYears} Years ({road.warrantyYears * 12} Months)
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-slate-400 uppercase font-bold">Allocated Budget</label>
              <div className="text-sm font-bold text-emerald-700 font-mono flex items-center gap-0.5 mt-0.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                {road.allocatedBudget}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Contractor Name, Company & Address */}
        <div className="bg-slate-900 text-white p-4 shadow-sm space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
              <HardHat className="w-4 h-4 text-emerald-400" />
              Contractor Specifications
            </span>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 border border-slate-700">
              Lic: {road.licenseNo}
            </span>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase font-bold">Responsible Contractor</label>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
              {road.contractorName}
            </h3>
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 uppercase font-bold">Primary Contractor Firm</label>
            <p className="text-xs font-bold text-slate-200 italic flex items-center gap-1 mt-0.5">
              <Building className="w-3 h-3 text-emerald-400 shrink-0" />
              {road.contractorCompany}
            </p>
          </div>

          <div className="pt-1 border-t border-slate-800/80">
            <label className="block text-[10px] text-slate-400 uppercase font-bold">Contractor Office Address</label>
            <p className="text-xs text-slate-300 flex items-start gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0 mt-0.5" />
              {road.contractorAddress}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1 font-mono">
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-emerald-400" /> {road.contractorPhone}
            </span>
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3 text-emerald-400" /> {road.contractorEmail}
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};

