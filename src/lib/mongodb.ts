import { MongoClient, Db } from 'mongodb';

const options = {
  serverSelectionTimeoutMS: 5000,
};

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;
let hasTested = false;

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI || '';
  return Boolean(uri && uri.trim().length > 0 && !uri.includes('<db_password>'));
}

export async function getClient(): Promise<MongoClient> {
  const currentUri = process.env.MONGODB_URI || '';
  if (!currentUri) {
    throw new Error(
      'MONGODB_URI is not defined. Please add MONGODB_URI to your .env.local file.'
    );
  }

  if (currentUri.includes('<db_password>')) {
    throw new Error(
      'MONGODB_URI still contains the placeholder <db_password>. Please update it with your real password in .env.local.'
    );
  }

  if (process.env.NODE_ENV === 'development') {
    if (!global._mongoClientPromise) {
      client = new MongoClient(currentUri, options);
      global._mongoClientPromise = client.connect();
    }
    return global._mongoClientPromise;
  } else {
    if (!clientPromise) {
      client = new MongoClient(currentUri, options);
      clientPromise = client.connect();
    }
    return clientPromise;
  }
}

export async function getDatabase(dbName?: string): Promise<Db> {
  const client = await getClient();
  // Default to 'moviestream' database if not specified
  return client.db(dbName || 'moviestream');
}

export async function testMongoConnection(force = false): Promise<boolean> {
  if (hasTested && !force) return true;
  hasTested = true;

  const currentUri = process.env.MONGODB_URI || '';
  if (!currentUri) {
    console.log('\x1b[33m%s\x1b[0m', '⚠️  [MongoDB] MONGODB_URI is not set in .env.local');
    return false;
  }

  if (currentUri.includes('<db_password>')) {
    console.log(
      '\x1b[33m%s\x1b[0m',
      '⚠️  [MongoDB] Please replace <db_password> in your .env.local with your real MongoDB Atlas password.'
    );
    return false;
  }

  try {
    const db = await getDatabase();
    await db.command({ ping: 1 });
    console.log(
      '\x1b[32m%s\x1b[0m',
      `\n==================================================\n✅ MongoDB connection successful!\n   Connected to database: "${db.databaseName}"\n==================================================\n`
    );
    return true;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.log(
      '\x1b[31m%s\x1b[0m',
      `\n==================================================\n❌ MongoDB connection failed!\n   Error: ${msg}\n   Please check your password and IP access in Atlas.\n==================================================\n`
    );
    return false;
  }
}
