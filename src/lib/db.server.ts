import { Pool } from "pg";
import { getServerEnv } from "./env";
import type { QueryResult, QueryResultRow } from "pg";

export const pool = new Pool({
  user: getServerEnv().POSTGRES_USER,
  password: getServerEnv().POSTGRES_PASSWORD,
  host: getServerEnv().POSTGRES_HOST,
  port: getServerEnv().POSTGRES_PORT,
  database: getServerEnv().POSTGRES_DB,
  ssl: getServerEnv().POSTGRES_SSL,
});

const DB_DELAY = 1200; // Simulate network/database latency

const simulateDelay = () => new Promise((res) => setTimeout(res, DB_DELAY));

export async function query<T extends QueryResultRow>(
  text: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: any[],
): Promise<QueryResult<T>> {
  await simulateDelay();
  try {
    return await pool.query<T>(text, params);
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error as { code?: string }).code === "ECONNREFUSED"
    ) {
      throw new Error(
        "Database connection refused. Please check if the database server is running.",
      );
    } else {
      throw error;
    }
  }
}
