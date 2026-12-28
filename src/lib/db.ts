import { Pool, PoolClient, QueryResult, QueryResultRow, types } from 'pg';

// Parse PostgreSQL NUMERIC (OID 1700) and INT8/COUNT (OID 20) directly as JS numbers
types.setTypeParser(1700, (val) => (val === null ? null : parseFloat(val)));
types.setTypeParser(20, (val) => (val === null ? null : parseInt(val, 10)));

declare global {
  // eslint-disable-next-line no-var
  var __rsMotoPgPool: Pool | undefined;
}

export function getPool(): Pool {
  if (!global.__rsMotoPgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        'Missing DATABASE_URL environment variable. Add your Supabase PostgreSQL connection string to .env.local or Netlify Environment Variables.'
      );
    }

    const isLocal =
      connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

    global.__rsMotoPgPool = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  }
  return global.__rsMotoPgPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  const pool = getPool();
  const res: QueryResult<T> = await pool.query<T>(sql, params);
  return res.rows;
}

export async function execute(
  sql: string,
  params: unknown[] = []
): Promise<QueryResult> {
  const pool = getPool();
  return pool.query(sql, params);
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
