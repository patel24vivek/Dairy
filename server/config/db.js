import dns from 'node:dns';
import mongoose from 'mongoose';

let cachedConnection = null;

/**
 * Connect to MongoDB using MONGODB_URI from environment variables.
 * Caches the connection across serverless invocations.
 */
export async function connectDB() {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('<db_password>') || uri.includes('<username>')) {
    throw new Error('MONGODB_URI is missing or contains placeholder values');
  }

  // Work around local Windows DNS servers that refuse SRV record lookups for mongodb+srv://
  if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  cachedConnection = await mongoose.connect(uri);
  console.log(`✅ MongoDB Connected: ${cachedConnection.connection.host} (db: ${cachedConnection.connection.name})`);
  return cachedConnection;
}
