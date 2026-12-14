/**
 * Type definitions for AEE (Agro EDI Europe) codes
 * Auto-generated from dict/aee_codes.yml
 */

/**
 * Unified AEE codes dictionary
 * Contains all code categories with their code→label mappings
 * 
 * Categories include:
 * - input_nature: Types of agricultural inputs (herbicides, fertilizers, etc.)
 * - organic_fertilizer_type: Types of organic fertilizers
 * - And other agricultural operation codes
 */
export const AEE_CODES: {
  [category: string]: {
    [code: string]: string;
  };
};

/** French description of each code category */
export const AEE_CATEGORY_LABELS: {
  [category: string]: string;
};

/** A category in which a code was found */
export interface AeeCodeMatch {
  /** Category key (e.g. 'input_nature') */
  category: string;
  /** French description of the category (e.g. "Type d'intrant") */
  category_label: string;
  /** Label of the code in this category */
  label: string;
}

/** Everything known about a single AEE code */
export interface DecodedAeeCodePart {
  /** Normalized code (trimmed, upper-cased) */
  code: string;
  /** True if the code is known */
  found: boolean;
  /** Label of the first match (or joined component labels for a composite code) */
  label?: string;
  /** All categories in which the code was found */
  matches: AeeCodeMatch[];
}

export interface DecodedAeeCode extends DecodedAeeCodePart {
  /** For composite codes (e.g. 'ZCSZLD'): each 3-character part decoded */
  components?: DecodedAeeCodePart[];
}

/** Decode an AgroEDI (AEE) code and return everything known about it */
export function decodeAeeCode(code: string): DecodedAeeCode;

/** Find the first label for a code by searching all categories */
export function findLabel(code: string): string | undefined;

/** Get the label of a code in a specific category */
export function getLabel(category: string, code: string): string | undefined;

/** Get all codes of a category */
export function getCodes(category: string): { [code: string]: string };

export default AEE_CODES;
