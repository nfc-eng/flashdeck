import { migrate, openDatabase, type AppDatabase } from "@flashdeck/db";

const globalDb = globalThis as unknown as { flashdeckDb?: AppDatabase };

export async function database(): Promise<AppDatabase> {
  if (!globalDb.flashdeckDb) {
    globalDb.flashdeckDb = openDatabase();
    await migrate(globalDb.flashdeckDb);
  }
  return globalDb.flashdeckDb;
}
