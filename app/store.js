import { PGlite } from "@electric-sql/pglite";
import pg from "pg";
import { apply, seed } from "../projects/domain.js";
async function connect() {
  const db = process.env.DATABASE_URL
    ? new pg.Pool({ connectionString: process.env.DATABASE_URL })
    : new PGlite();
  await db.query(
    "CREATE TABLE IF NOT EXISTS axle_workspaces (visitor uuid, school text, state jsonb NOT NULL, PRIMARY KEY(visitor,school))",
  );
  return db;
}
export async function run(visitor, school, action) {
  if (!["oak", "bay"].includes(school)) throw Error("Unknown school.");
  const db = await (globalThis.portfolioDB ??= connect());
  async function work(tx) {
    const keys = [visitor, school];
    await tx.query(
      "INSERT INTO axle_workspaces VALUES ($1,$2,$3) ON CONFLICT DO NOTHING",
      [...keys, JSON.stringify(seed(school))],
    );
    const {
      rows: [{ state }],
    } = await tx.query(
      "SELECT state FROM axle_workspaces WHERE visitor=$1 AND school=$2 FOR UPDATE",
      keys,
    );
    if (!action) return state;
    const next = apply(state, action);
    await tx.query(
      "UPDATE axle_workspaces SET state=$3 WHERE visitor=$1 AND school=$2",
      [...keys, JSON.stringify(next)],
    );
    return next;
  }
  if (db instanceof PGlite) return db.transaction(work);
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}
