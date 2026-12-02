export type UserSettingKey =
  | "DEFAULT_WORKSPACE"
  | "DEFAULT_CURRENCY"
  | "DEFAULT_BANK"
  | "AUTO_INCOME_ENABLED"
  | "CREDIT_STATEMENT_MODE";

export interface UserSetting {
  key: UserSettingKey;
  value: number | null;
}
