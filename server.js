const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');
const { fileURLToPath } = require('url');
// Polyfill __dirname in CommonJS not needed, but keep compatibility if transpiled
const __dirname_local = __dirname || require('path').dirname(require.main.filename);

dotenv.config({ path: path.join(__dirname_local, '.env') });

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Ensure upload directories
const UPLOAD_ROOT = path.join(process.cwd(), 'uploads');
const CAR_UPLOADS = path.join(UPLOAD_ROOT, 'cars');
fs.mkdirSync(CAR_UPLOADS, { recursive: true });
app.use('/uploads', express.static(UPLOAD_ROOT));
app.use('/assets', express.static(path.join(process.cwd(), 'assets')));

// Load routes
app.use('/api', require('./routes'));

// Error handler (after routes)
app.use(require('./middleware/error'));

// MongoDB connect
function redact(uri) {
  try { return uri.replace(/(mongodb(?:\+srv)?:\/\/)([^:@]+):([^@]+)@/, (_,p,u)=> p + u + ":***@"); } catch { return "***"; }
}
const MONGODB_URI = (process.env.MONGODB_URI || '').trim();
if (!MONGODB_URI) {
  console.error('[MongoDB] MONGODB_URI manquante. Vérifie backend/.env');
  process.exit(1);
}
console.log('[MongoDB] Connecting to:', redact(MONGODB_URI));
mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 12000 })
  .then(() => console.log('[MongoDB] Connected.'))
  .catch(err => { console.error('[MongoDB] Connection error:', err && err.message ? err.message : err); process.exit(1); });

// Start
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`API Garage sur http://localhost:${PORT}`));
