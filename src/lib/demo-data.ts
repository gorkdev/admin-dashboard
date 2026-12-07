/**
 * Demo data for the template. Replace these functions with real queries;
 * the screens only depend on the shapes below.
 */

/** The template shows a fixed moment so screenshots stay the same. */
export const NOW = new Date("2026-12-07T14:20:00+03:00");

/** Cumulative takings per hour, in thousands of TL. Index 0 = 00:00. */
export const yesterdayByHour = [
  0, 0, 0, 0, 0, 0, 0.2, 0.9, 2.1, 3.8, 5.6, 7.4, 9.1, 10.6, 12.3, 13.4, 14.3, 15.0, 15.6, 16.1,
  16.4, 16.7, 16.85, 16.9, 16.905,
];
export const todayByHour = [0, 0, 0, 0, 0, 0, 0.3, 1.2, 2.7, 4.8, 7.2, 9.8, 12.5, 15.1, 17.6];

export const today = {
  takings: 18420.5,
  yesterdayTotal: 16905,
  yesterdaySameTime: 12310,
};

export type PendingKind = "approvals" | "overdue" | "failedPayments" | "contracts";

export type Period = "7-gun" | "30-gun" | "12-ay";
export const periods: Period[] = ["7-gun", "30-gun", "12-ay"];

export type PeriodStats = {
  takings: number;
  takingsChange: number;
  activeUsers: number;
  activeUsersDelta: number;
  newOrgs: number;
  newOrgsBefore: number;
  refunds: number;
  refundsChange: number;
};

export const statsByPeriod: Record<Period, PeriodStats> = {
  "7-gun": {
    takings: 118240,
    takingsChange: 6.4,
    activeUsers: 1102,
    activeUsersDelta: 18,
    newOrgs: 2,
    newOrgsBefore: 1,
    refunds: 2150,
    refundsChange: -12.0,
  },
  "30-gun": {
    takings: 482350,
    takingsChange: 12.8,
    activeUsers: 1284,
    activeUsersDelta: 52,
    newOrgs: 6,
    newOrgsBefore: 4,
    refunds: 12480,
    refundsChange: 3.1,
  },
  "12-ay": {
    takings: 5124800,
    takingsChange: 31.5,
    activeUsers: 1284,
    activeUsersDelta: 412,
    newOrgs: 36,
    newOrgsBefore: 22,
    refunds: 98320,
    refundsChange: 8.7,
  },
};
