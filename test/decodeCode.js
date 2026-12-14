#!/usr/bin/env node

import { decodeAeeCode } from '../parse.js';

/**
 * Décode un ou plusieurs codes AgroEDI (AEE) et affiche le résultat en JSON
 *
 * Usage: node test/decodeCode.js <code> [<code> ...]
 */

const codes = process.argv.slice(2);

if (codes.length === 0) {
  console.error('Usage: node test/decodeCode.js <code> [<code> ...]');
  console.error('');
  console.error('Example:');
  console.error('  node test/decodeCode.js ZCLZER');
  process.exit(1);
}

const results = codes.map(decodeAeeCode);
console.log(JSON.stringify(codes.length === 1 ? results[0] : results, null, 2));

process.exit(results.every((r) => r.found) ? 0 : 2);
