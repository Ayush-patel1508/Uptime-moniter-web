import mongoose from 'mongoose';

const RETRY_DELAY_MS = 5000;
const STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

export const getDbState = () => STATES[mongoose.connection.readyState] ?? 'unknown';
export const isDbConnected = () => mongoose.connection.readyState === 1;

// Retries the first connection so the API can start before MongoDB is ready.
// Once connected, the MongoDB driver handles reconnection itself.
export async function connectDb(uri) {
  for (;;) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      console.log('[db] connected');
      return;
    } catch (error) {
      console.error(`[db] connection failed: ${error.message}. Retrying in ${RETRY_DELAY_MS / 1000}s`);
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

export const disconnectDb = () => mongoose.disconnect();
