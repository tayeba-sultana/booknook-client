import "server-only";
import dns from "node:dns";
import { MongoClient } from "mongodb";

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

// One pool per warm runtime, shared across route bundles and development reloads.
// Cache the pending attempt too, so concurrent cold requests wait for the same pool.
const runtime = globalThis as typeof globalThis & {
  bookNookMongo?: Promise<MongoClient>;
};

export function getMongoClient(): Promise<MongoClient> {
  if (runtime.bookNookMongo) return runtime.bookNookMongo;

  const client = new MongoClient(mongoUri);
  function invalidate() {
    // Late events from a failed attempt must never evict its replacement.
    if (runtime.bookNookMongo === pending) delete runtime.bookNookMongo;
  }

  client.once("topologyClosed", invalidate);
  const pending = client.connect().catch(async () => {
    invalidate();
    // Only dispose of a failed initialization. Healthy pools live across requests.
    await client.close().catch(() => {});
    throw new Error("Unable to connect to the authentication database.");
  });
  runtime.bookNookMongo = pending;
  return pending;
}

export function authDatabase(client: MongoClient) {
  return client.db(mongoDbName);
}
