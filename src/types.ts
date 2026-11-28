export interface RoadRecord {
  id: string;
  qrCodeId: string;
  name: string;
  section: string;
  zone: string;
  area: string;
  district: string;
  state: string;
  city: string;
  postalCode: string;
  contractorName: string;
  contractorCompany: string;
  contractorAddress: string;
  contractorPhone: string;
  contractorEmail: string;
  licenseNo: string;
  constructionDate: string; // YYYY-MM-DD
  warrantyYears: number;
  allocatedBudget: string;
  roadType: "Asphalt Highway" | "Concrete Urban Road" | "Arterial Street" | "Rural Feeder Road";
  lengthKm: number;
  roadAgeText?: string;
  totalMonths?: number;
  isUnderWarranty?: boolean;
  warrantyRemainingMonths?: number;
}

export interface CnnProbability {
  className: string;
  probability: number;
}

export interface AiAnalysisResult {
  primaryClass: "Pothole" | "Rain Water in Pothole" | "Garbage Waste" | "Cracks / Surface Wear" | "Normal Road";
  confidence: number;
  severityScore: number; // 1-10
  waterloggingDetected: boolean;
  garbageDetected: boolean;
  potholeCount?: number;
  estimatedDepthCm?: number;
  estimatedGarbageAreaSqM?: number;
  garbageType?: string;
  drainageBlockageRisk?: "High" | "Moderate" | "Low" | "None";
  healthHazardRating?: "Critical" | "Severe" | "Moderate" | "Low";
  summary: string;
  recommendedAction: string;
  cnnProbabilities: CnnProbability[];
  conv1Activation?: number;
  conv2Activation?: number;
  inferenceTimeMs: number;
}

export interface GpsLocationData {
  latitude: number;
  longitude: number;
  mapsUrl: string;
  accuracyMeters?: number;
  timestamp: string;
  deviceInfo: string;
  liveAddress?: string;
  roadStreet?: string;
  suburb?: string;
  cityDistrict?: string;
  stateRegion?: string;
  postcode?: string;
  country?: string;
  isReverseGeocoded?: boolean;
  stampedAt?: string;
}

export type ComplaintStatus = "Pending" | "Under Verification" | "Assigned" | "Notice Issued" | "Repair Scheduled" | "Resolved" | "Closed";

export interface RoadComplaint {
  id: string;
  ticketNo: string;
  roadId: string;
  roadName: string;
  area: string;
  district: string;
  state: string;
  city?: string;
  roadLocation: string;
  category: "Pothole / Crater" | "Waterlogging / Rain Damage" | "Illegal Garbage Dump" | "Surface Crack / Fatigue" | "Other Infrastructure Damage";
  description: string;
  contractorName: string;
  contractorCompany: string;
  roadAgeMonths: number;
  isUnderWarranty: boolean;
  citizenName: string;
  citizenPhone: string;
  citizenAddress: string;
  imageUrl?: string;
  additionalPhotoUrls?: string[];
  videoUrl?: string;
  gps?: GpsLocationData;
  damageType: "Pothole" | "Rain Water in Pothole" | "Garbage Waste" | "Cracks / Surface Wear" | "Normal Road";
  severityScore: number; // 1 - 10
  waterloggingDetected: boolean;
  garbageDetected: boolean;
  estimatedGarbageAreaSqM?: number;
  garbageType?: string;
  drainageBlockageRisk?: "High" | "Moderate" | "Low" | "None";
  healthHazardRating?: "Critical" | "Severe" | "Moderate" | "Low";
  confidence: number;
  cnnMetrics: {
    conv1Activation: number;
    conv2Activation: number;
    inferenceTimeMs: number;
    predictedClasses: CnnProbability[];
  };
  aiAnalysisSummary: string;
  contractorPenaltyTriggered: boolean;
  penaltyAmountEstimated?: string;
  status: ComplaintStatus;
  createdAt: string;
  updatedAt?: string;
  auditNotes?: string;
  assignedOfficer?: string;
  repairProofUrl?: string;
  repairNotes?: string;
  repairVerification?: RepairVerificationResult;
  aiAuditWorkflow?: AiAuditWorkflowData;
  storedInAiAudit?: boolean;
  storedInAiAuditAt?: string;
  receiptDownloadedByAdmin?: boolean;
  receiptDownloadedAt?: string;
  receiptDownloadedBy?: string;
  receiptDownloadCount?: number;
  receiptMailed?: boolean;
  receiptMailedAt?: string;
  receiptMailedTo?: string[];
  receiptDispatchNotes?: string;
}

export interface AiAuditWorkflowStage {
  id: string;
  name: string;
  status: "completed" | "in_progress" | "flagged" | "passed";
  timestamp: string;
  title: string;
  details: string;
  confidenceScore?: number;
  metrics?: Record<string, string | number | boolean>;
}

export interface AiAuditWorkflowData {
  auditId: string;
  auditHash: string; // Cryptographic SHA-256 seal
  executedAt: string;
  currentStageIndex: number; // 0 to 4
  overallVerdict: "CONTRACTOR_PENALTY_ENFORCED" | "MUNICIPAL_MAINTENANCE_ALLOCATED" | "CRITICAL_HAZARD_FLAGGED" | "VERIFIED_STANDBY";
  liabilityAttribution: {
    responsibleParty: "Contractor Concessionaire" | "Municipal Corporation PWD" | "National Highways Authority";
    liabilityPercentage: number;
    statutoryClause: string;
    penaltyLevied: boolean;
    penaltyAmount?: string;
    concessionaireName: string;
    concessionaireCompany: string;
    warrantyStatus: string;
  };
  stages: AiAuditWorkflowStage[];
  slaDeadline: string;
  slaRemainingHours: number;
  riskIndex: "CRITICAL" | "HIGH" | "MODERATE" | "LOW";
  integritySeal: string;
  aiEngine: "Gemini Vision & Neural Inspection Engine v4.2";
}

export interface RepairVerificationResult {
  verifiedAt: string;
  defectResolved: boolean;
  confidence: number;
  surfaceQualityScore: number; // 1-10
  verdict: "PASSED_VERIFIED" | "INCOMPLETE_REPAIR" | "REJECTED";
  comparisonSummary: string;
  remainingDefects?: string[];
  beforeImageUrl: string;
  afterImageUrl: string;
  waivePenaltyEligible: boolean;
  verifiedBy: "Gemini Vision AI Engine" | "AI Inspection Core";
}

export interface AuditLogEntry {
  id: string;
  complaintId: string;
  roadId: string;
  ticketNo: string;
  userRole: "Citizen" | "Government Officer" | "Contractor" | "AI System Audit";
  action: string;
  previousStatus?: string;
  newStatus?: string;
  timestamp: string;
  gpsCoordinates?: string;
  aiPredictionSummary?: string;
  notes: string;
}

export interface EmailDispatchLog {
  id: string;
  ticketNo: string;
  recipientRole: "Road Authority" | "Contractor" | "District Engineer" | "Admin";
  recipientEmail: string;
  subject: string;
  dispatchedAt: string;
  status: "Sent" | "Delivered";
  summaryPayload: {
    roadName: string;
    damageType: string;
    severityScore: number;
    gpsLocation: string;
  };
}

export interface ContractorPerformance {
  contractorCompany: string;
  contractorName: string;
  totalRoadsManaged: number;
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  warrantyViolations: number;
  avgResolutionDays: number;
  complianceRating: number; // 0-100%
}

export interface GovernmentAnalytics {
  totalRoads: number;
  totalContractors: number;
  totalComplaints: number;
  pendingComplaints: number;
  underVerificationComplaints: number;
  assignedComplaints: number;
  resolvedComplaints: number;
  closedComplaints: number;
  districtStats: Array<{ district: string; count: number; resolved: number }>;
  aiDamageStats: Array<{ type: string; count: number; avgSeverity: number }>;
  contractorLeaderboard: ContractorPerformance[];
  accidentAnalytics: {
    highRiskPotholeCorridors: number;
    preventedHazardSites: number;
    accidentsAvoidedEstimate: number;
    rainySeasonRiskLevel: "High" | "Moderate" | "Low";
  };
  monthlyTrends: Array<{ month: string; filed: number; resolved: number }>;
  heatMapPoints: Array<{
    id: string;
    roadName: string;
    lat: number;
    lng: number;
    severity: number;
    damageType: string;
    status: string;
  }>;
}

export interface DatasetStats {
  datasetName: string;
  totalImages: number;
  splitRatio: string;
  trainCount: number;
  testCount: number;
  metrics: {
    overallAccuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    epochs: number;
    batchSize: number;
    learningRate: string;
  };
  confusionMatrix: Array<{
    class: string;
    truePothole: number;
    trueWaterlogged: number;
    trueGarbage: number;
    trueCracks: number;
    trueNormal: number;
  }>;
  testSamples: Array<{
    id: string;
    title: string;
    damageType: string;
    confidence: number;
    url: string;
    description: string;
  }>;
}
