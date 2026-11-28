import { sql, type SQL } from "drizzle-orm";

import { many, type AppDatabase } from "../open";
import { asNumber, asText } from "./numbers";

export type GradeRow = {
  variant_kind: string | null;
  grade: number;
  holdout: number;
};

export async function gradesForDevice(
  db: AppDatabase,
  deviceId: string,
): Promise<GradeRow[]> {
  return grades(db, sql`device_id = ${deviceId}`);
}

export async function gradesForAll(db: AppDatabase): Promise<GradeRow[]> {
  return grades(db, sql`1 = 1`);
}

async function grades(db: AppDatabase, where: SQL): Promise<GradeRow[]> {
  const rows = await many<Record<string, unknown>>(
    db,
    sql`select variant_kind, grade, holdout from review_logs where reverts_id is null and not exists (select 1 from review_logs undone where undone.reverts_id = review_logs.id) and ${where}`,
  );
  return rows.map((row) => mapGrade(row));
}

function mapGrade(row: Record<string, unknown>): GradeRow {
  return {
    variant_kind: asText(row.variant_kind),
    grade: asNumber(row.grade) ?? 0,
    holdout: asNumber(row.holdout) ?? 0,
  };
}
