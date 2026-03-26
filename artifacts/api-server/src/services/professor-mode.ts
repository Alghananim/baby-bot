export type ProfessorReviewStatus = "pending" | "approved" | "rejected" | "needs_modification";

export interface ProfessorReview {
  id: string;
  timestamp: string;
  type: "lesson" | "pattern" | "calibration" | "strategy" | "risk_parameter";
  subject: string;
  status: ProfessorReviewStatus;
  proposedChange: string;
  professorNotes: string;
  riskAssessment: string;
  impactScore: number;
  autoApproveEligible: boolean;
}

export interface ProfessorModeState {
  enabled: boolean;
  professorConfidence: number;
  pendingReviews: number;
  totalReviewed: number;
  approvalRate: number;
  rejectionRate: number;
  modificationRate: number;
  lastReviewSession: string;
  autoLearnEnabled: boolean;
  autoLearnScope: string[];
  guardrails: string[];
  reviews: ProfessorReview[];
}

export function getProfessorState(): ProfessorModeState {
  return {
    enabled: true,
    professorConfidence: 94,
    pendingReviews: 2,
    totalReviewed: 38,
    approvalRate: 76,
    rejectionRate: 8,
    modificationRate: 16,
    lastReviewSession: new Date(Date.now() - 86400000).toISOString(),
    autoLearnEnabled: true,
    autoLearnScope: ["pattern_recognition", "exit_timing"],
    guardrails: [
      "Cannot modify risk parameters without professor approval",
      "Cannot add new source without verification",
      "Cannot change position sizing rules",
      "Cannot alter emergency freeze thresholds",
      "Maximum 3 lessons per day without professor review",
    ],
    reviews: [
      {
        id: "pr1", timestamp: new Date(Date.now() - 3600000).toISOString(),
        type: "lesson", subject: "New pattern: Gold intraday mean reversion at Asian close",
        status: "pending", proposedChange: "Add new trading pattern with 65% confidence based on 6 observations",
        professorNotes: "", riskAssessment: "Low risk — pattern is additive, does not modify existing strategies",
        impactScore: 35, autoApproveEligible: false,
      },
      {
        id: "pr2", timestamp: new Date(Date.now() - 7200000).toISOString(),
        type: "risk_parameter", subject: "Oil trailing stop distance adjustment",
        status: "pending", proposedChange: "Increase oil trailing stop from 1.0x ATR to 1.3x ATR based on recent whipsaw analysis",
        professorNotes: "", riskAssessment: "Medium risk — increases per-trade risk exposure but may improve win rate",
        impactScore: 65, autoApproveEligible: false,
      },
      {
        id: "pr3", timestamp: new Date(Date.now() - 86400000).toISOString(),
        type: "calibration", subject: "Sentiment NLP model recalibration",
        status: "approved", proposedChange: "Recalibrate NLP sentiment weights after detecting 12% false positive rate on oil news",
        professorNotes: "Approved — false positive rate was above 10% threshold. Monitor for 48h post-calibration.",
        riskAssessment: "Low risk — improves signal quality", impactScore: 40, autoApproveEligible: true,
      },
    ],
  };
}
