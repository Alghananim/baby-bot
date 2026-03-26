import { pgEnum } from "drizzle-orm/pg-core";

export const orderSideEnum = pgEnum("order_side", ["buy", "sell"]);
export const orderTypeEnum = pgEnum("order_type", ["market", "limit", "stop", "stop_limit"]);
export const orderStatusEnum = pgEnum("order_status", [
  "pending", "submitted", "acknowledged", "partially_filled",
  "filled", "cancelled", "rejected", "expired",
]);
export const positionStatusEnum = pgEnum("position_status", ["open", "closed", "liquidated"]);
export const signalDirectionEnum = pgEnum("signal_direction", ["long", "short", "flat"]);
export const alertSeverityEnum = pgEnum("alert_severity", ["info", "warning", "critical"]);
export const alertStatusEnum = pgEnum("alert_status", ["active", "acknowledged", "resolved", "expired"]);
export const executionModeEnum = pgEnum("execution_mode", ["paper", "live"]);
export const assetEnum = pgEnum("asset_type", ["gold", "oil"]);
