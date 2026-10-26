import pg from 'pg';
import {databaseConfig} from './config.ts';
const globalDb = globalThis as unknown as { attendancePool?: pg.Pool };
export const pool = globalDb.attendancePool ?? new pg.Pool(databaseConfig());
globalDb.attendancePool = pool;
export async function transaction<T>(work:(db:pg.PoolClient)=>Promise<T>):Promise<T> {
  const db=await pool.connect();
  try { await db.query('BEGIN'); const value=await work(db); await db.query('COMMIT'); return value; }
  catch(error) { await db.query('ROLLBACK'); throw error; }
  finally { db.release(); }
}
