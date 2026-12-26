import mongoose from 'mongoose';
import dns from 'dns';
import { env } from './env.js';

// Optionally override DNS servers (useful on restricted local networks for SRV lookups)
if (env.FORCE_PUBLIC_DNS) {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch {
    // Ignore if fails
  }
}

let isConnected = false;

export const connectDB = async () => {
  if (isConnected) return;

  try {
    const conn = await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: env.isProd ? 50 : 10,
      minPoolSize: env.isProd ? 5 : 1,
    });
    isConnected = true;
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  if (!isConnected && mongoose.connection.readyState === 0) return;
  try {
    await mongoose.disconnect();
    isConnected = false;
    console.log('✅ MongoDB disconnected gracefully');
  } catch (error) {
    console.error('❌ Error disconnecting MongoDB:', error.message);
  }
};

export const isDBReady = () => mongoose.connection.readyState === 1;

mongoose.connection.on('disconnected', () => {
  isConnected = false;
  console.warn('⚠️  MongoDB disconnected');
});
