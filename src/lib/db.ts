import mongoose from "mongoose";

const DEFAULT_MONGODB_URI = "mongodb://127.0.0.1:27017/shopnow";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  isFallback: boolean;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  conn: null,
  promise: null,
  isFallback: false,
};

global.mongooseCache = cached;

export async function connectToDatabase() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return { isFallback: false, connection: cached.conn };
  }

  const uri = process.env.MONGODB_URI || DEFAULT_MONGODB_URI;

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      serverSelectionTimeoutMS: 10000,
    };

    cached.promise = mongoose.connect(uri, opts);
  }

  try {
    cached.conn = await cached.promise;
    cached.isFallback = false;
    return { isFallback: false, connection: cached.conn };
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    cached.isFallback = true;
    console.warn(
      `[Database] Could not connect to MongoDB (${(error as Error).message}).`
    );
    return { isFallback: true, connection: null };
  }
}

export function isUsingFallbackDb(): boolean {
  return cached.isFallback;
}
