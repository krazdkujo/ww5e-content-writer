// T018: Balance warning model for validation feedback

export type WarningLevel = "info" | "warning" | "critical";

export type WarningCategory =
  | "damage"
  | "survivability"
  | "utility"
  | "non-standard"
  | "overpowered"
  | "underpowered"
  | "unclear";

export interface BalanceWarning {
  severity: WarningLevel;
  category: WarningCategory;
  abilityName: string;
  message: string;
  suggestion?: string;
  ruleViolated?: string;
}

export interface WarningRule {
  id: string;
  check: (ability: { name: string; description: string }, cr: number) => boolean;
  generateWarning: (ability: { name: string; description: string }, cr: number) => BalanceWarning;
}
