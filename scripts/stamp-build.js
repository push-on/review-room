import fs from 'node:fs';
import { VERSION } from '../src/lib/server/core.js';

// Source checkouts sometimes advance while a production server is still reading its old build.
fs.writeFileSync('build/review-room.version', VERSION + '\n');
