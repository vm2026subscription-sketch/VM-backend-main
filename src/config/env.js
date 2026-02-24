import { config } from "dotenv";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const envPath = join(__dirname, '..', '..', '.env');
console.log('🔍 Loading .env from:', envPath);
const result = config({ path: envPath });
if (result.error) {
  console.log('❌ Error loading .env:', result.error);
} else {
  console.log('✅ .env loaded successfully');
}
