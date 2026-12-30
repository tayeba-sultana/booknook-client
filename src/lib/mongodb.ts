import "server-only";
import dns from "node:dns";
import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.DB_NAME;

if (!uri) {
  throw new Error("Missing MONGODB_URI environment variable in .env.local");
}

if (!dbName) {
  throw new Error("Missing DB_NAME environment variable in .env.local");
}

const mongoUri = uri;
const mongoDbName = dbName;

// Local development only: use Google DNS to fix MongoDB Atlas SRV DNS errors.
// Runs synchronously before any MongoClient is created or connects.
// Both dns and dns.promises are needed because mongodb looks up SRV records via
// dns.promises.resolve, which can keep old servers if dns/promises loaded first.
if (process.env.NODE_ENV !== "production") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
  dns.promises.setServers(["8.8.8.8", "8.8.4.4"]);
}

type MongoCache = {
  client: MongoClient;
  clientPromise: Promise<MongoClient>;
};

const globalForMongo = global as typeof global & {
  mongoCache?: MongoCache;
};

function createMongoCache(): MongoCache {
  const client = new MongoClient(mongoUri);
  const clientPromise = client.connect();

  // Handle connection failures so a rejected promise is never left unhandled
  // or stuck in the cache. Callers awaiting clientPromise still get the error.
  clientPromise.catch(() => {
    if (globalForMongo.mongoCache?.client === client) {
      globalForMongo.mongoCache = undefined;
    }
    void client.close().catch(() => {});
  });

  return { client, clientPromise };
}

// Reuse the same client and connection promise across hot reloads in development
const cache =
  process.env.NODE_ENV !== "production"
    ? (globalForMongo.mongoCache ??= createMongoCache())
    : createMongoCache();

export const client = cache.client;
export const clientPromise = cache.clientPromise;
export const db = client.db(mongoDbName);

export async function getDb(): Promise<Db> {
  await clientPromise;
  return db;
}
