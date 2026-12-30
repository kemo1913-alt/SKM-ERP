import { MongoClient } from 'mongodb';

// Cached Mongo client. The database name comes from the connection URI
// (e.g. mongodb.net/<dbname>?...), so db() resolves to the right database.
let _client = null;

export async function getDb() {
  // If a cached client exists but its topology has closed, drop it so the
  // next call re-connects instead of throwing "Topology is closed".
  if (_client && _client.topology == null) {
    _client = null;
  }
  if (_client) {
    try {
      return _client.db();
    } catch {
      _client = null;
    }
  }
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI not set in environment (.env)');
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 15000,
    tls: true,
    tlsAllowInvalidCertificates: true,
  });
  // Reset the cache whenever the connection drops so calls re-connect.
  client.on('close', () => { if (_client === client) _client = null; });
  try {
    await client.connect();
  } catch (err) {
    _client = null;
    throw err;
  }
  _client = client;
  return _client.db();
}