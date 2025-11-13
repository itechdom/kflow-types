import { Concept } from './concept';

/**
 * Base graph structure - shared
 */
export interface BaseConceptGraph {
  concepts: Map<string, Concept>;
}

/**
 * Frontend graph with metadata
 */
export interface ConceptGraph extends BaseConceptGraph {
  id: string;
  seedConceptId: string;
  createdAt: number;
  updatedAt: number;
  model?: string;
}

/**
 * JSON-serializable version for storage
 */
export interface ConceptGraphJSON {
  id: string;
  seedConceptId: string;
  concepts: Record<string, Concept>;
  createdAt: number;
  updatedAt: number;
  model?: string;
}

