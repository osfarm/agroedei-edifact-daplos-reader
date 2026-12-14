#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';

/**
 * Build script: Convert AEE codes from YAML to JavaScript
 * 
 * This script reads dict/aee_codes.yml and generates dict/aee_codes.js
 * with all the code mappings ready to be imported.
 */

/**
 * Human-readable (French) descriptions of each category of the YAML file.
 */
const CATEGORY_LABELS = {
  input_nature: "Type d'intrant",
  organic_input: 'Apport organique',
  calco_magnesian: 'Amendement calco-magnésien',
  effluent_qualifier: "Qualifiant de l'effluent",
  seed_qualifier: 'Qualifiant de la semence',
  technical_characteristics: 'Caractéristique technique',
  units: 'Unité de mesure',
  crop_species: 'Espèce culturale',
  sowing_period: 'Période de semis',
  crop_combined: 'Combinaison espèce + usage final',
  ferti: 'Composition fertilisant',
  other_codes: 'Autre code AEE',
};

const yamlPath = path.join(process.cwd(), 'dict/aee_codes.yml');
const jsPath = path.join(process.cwd(), 'dict/aee_codes.js');

try {
  console.log('Reading AEE codes from YAML...');
  const yamlContent = fs.readFileSync(yamlPath, 'utf8');
  const aeeCodes = yaml.load(yamlContent);

  console.log('Generating JavaScript module...');
  
  // Generate JS file with all code mappings in a single object
  const jsContent = `// Auto-generated from dict/aee_codes.yml
// DO NOT EDIT - Run 'npm run build:codes' to regenerate

/**
 * AEE (Agro EDI Europe) code mappings
 * Source: spec/daplos2024-fp-v09-5.md
 * Version: 0.95
 */

/**
 * Unified AEE codes dictionary
 * Contains all code categories with their code→label mappings
 */
export const AEE_CODES = ${JSON.stringify(aeeCodes, null, 2)};

/**
 * Find label for a code by searching all categories
 * @param {string} code - The AEE code (e.g., 'ZIV', 'SCA')
 * @returns {string|undefined} The label or undefined if not found
 */
export function findLabel(code) {
  for (const category of Object.values(AEE_CODES)) {
    if (category[code]) {
      return category[code];
    }
  }
  return undefined;
}

/**
 * Get label for a specific category
 * @param {string} category - Category name (e.g., 'input_nature', 'organic_input')
 * @param {string} code - The AEE code (e.g., 'ZIV', 'SCA')
 * @returns {string|undefined} The label or undefined if not found
 */
export function getLabel(category, code) {
  return AEE_CODES[category]?.[code];
}

/**
 * Get all codes for a category
 * @param {string} category - Category name
 * @returns {Object} Object mapping codes to labels
 */
export function getCodes(category) {
  return AEE_CODES[category] || {};
}

/**
 * French description of each code category
 */
export const AEE_CATEGORY_LABELS = ${JSON.stringify(CATEGORY_LABELS, null, 2)};

function lookupAll(code) {
  const matches = [];
  for (const [category, codes] of Object.entries(AEE_CODES)) {
    if (Object.prototype.hasOwnProperty.call(codes, code)) {
      matches.push({
        category,
        category_label: AEE_CATEGORY_LABELS[category] || category,
        label: codes[code],
      });
    }
  }
  return matches;
}

/**
 * Decode an AgroEDI (AEE) code and return everything known about it.
 *
 * - The code is trimmed and upper-cased before lookup.
 * - A code can belong to several categories (e.g. 'ZQG' is both an input
 *   nature and a seed qualifier): every match is returned in \`matches\`.
 * - Composite codes made of 3-character AEE codes (e.g. a crop species
 *   followed by final usage codes, such as 'ZCSZLD') are split and each
 *   part is decoded in \`components\`.
 *
 * @param {string} code - The AEE code (e.g., 'ZIV', 'ZCSZLD')
 * @returns {{
 *   code: string,
 *   found: boolean,
 *   label: string|undefined,
 *   matches: Array<{category: string, category_label: string, label: string}>,
 *   components?: Array<{code: string, found: boolean, label: string|undefined, matches: Array<{category: string, category_label: string, label: string}>}>
 * }}
 */
export function decodeAeeCode(code) {
  const normalized = String(code ?? '').trim().toUpperCase();
  const matches = normalized ? lookupAll(normalized) : [];
  const result = {
    code: normalized,
    found: matches.length > 0,
    label: matches[0]?.label,
    matches,
  };

  // Composite code: try splitting into 3-character AEE codes
  if (normalized.length > 3 && normalized.length % 3 === 0) {
    const components = normalized.match(/.{3}/g).map((part) => {
      const partMatches = lookupAll(part);
      return {
        code: part,
        found: partMatches.length > 0,
        label: partMatches[0]?.label,
        matches: partMatches,
      };
    });
    if (components.some((c) => c.found)) {
      result.components = components;
      if (!result.found && components.every((c) => c.found)) {
        result.found = true;
        result.label = components.map((c) => c.label).join(' - ');
      }
    }
  }

  return result;
}

export default AEE_CODES;
`;

  fs.writeFileSync(jsPath, jsContent, 'utf8');
  
  console.log(`✓ Successfully generated ${jsPath}`);
  console.log(`  Categories: ${Object.keys(aeeCodes).length}`);
  console.log(`  Total codes: ${Object.values(aeeCodes).reduce((sum, obj) => sum + Object.keys(obj).length, 0)}`);
  
} catch (error) {
  console.error('Error building AEE codes:', error.message);
  process.exit(1);
}
