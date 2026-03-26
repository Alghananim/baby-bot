import { Router, type IRouter } from "express";
import { GetControlsResponse, UpdateControlsBody, UpdateControlsResponse, ActivateEmergencyFreezeResponse, DeactivateEmergencyFreezeResponse, GetEmergencyStateResponse } from "@workspace/api-zod";

const router: IRouter = Router();

let controls = {
  executionLock: false,
  operationalMode: "supervised" as const,
  manualConfirmationRequired: true,
  riskCeiling: 5.0,
  strategyAdaptationLock: false,
  safeMode: false,
  maxPositionSize: 2.0,
  maxDailyTrades: 10,
  alertIntensity: "balanced" as const,
};

let emergencyState = {
  isFrozen: false,
  frozenAt: undefined as string | undefined,
  reason: undefined as string | undefined,
  frozenBy: undefined as "owner" | "system" | "bot" | undefined,
  affectedTrades: 0,
  resumeAvailable: true,
  systemProtectionActive: true,
};

router.get("/controls", (_req, res) => {
  const data = GetControlsResponse.parse(controls);
  res.json(data);
});

router.put("/controls", (req, res) => {
  const body = UpdateControlsBody.parse(req.body);
  controls = { ...controls, ...body };
  const data = UpdateControlsResponse.parse(controls);
  res.json(data);
});

router.post("/emergency/freeze", (_req, res) => {
  emergencyState = {
    isFrozen: true,
    frozenAt: new Date(),
    reason: "Emergency freeze activated by owner",
    frozenBy: "owner",
    affectedTrades: 2,
    resumeAvailable: true,
    systemProtectionActive: true,
  };
  const data = ActivateEmergencyFreezeResponse.parse(emergencyState);
  res.json(data);
});

router.post("/emergency/unfreeze", (_req, res) => {
  emergencyState = {
    isFrozen: false,
    frozenAt: undefined,
    reason: undefined,
    frozenBy: undefined,
    affectedTrades: 0,
    resumeAvailable: true,
    systemProtectionActive: true,
  };
  const data = DeactivateEmergencyFreezeResponse.parse(emergencyState);
  res.json(data);
});

router.get("/emergency/state", (_req, res) => {
  const data = GetEmergencyStateResponse.parse(emergencyState);
  res.json(data);
});

export default router;
