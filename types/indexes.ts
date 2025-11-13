/**
 * Graph indexes for fast lookups (from DATA-STRUCTURE-REFACTOR.md)
 */
export interface GraphIndexes {
  byId: Map<string, string>;
  byLayer: Map<number, Set<string>>;
  bySequence: Map<number, string>;
  seedConceptName: string | null;
  children: Map<string, Set<string>>;
  parents: Map<string, Set<string>>;
  prerequisites: Map<string, Set<string>>;
}

/**
 * Graph statistics
 */
export interface GraphStats {
  totalConcepts: number;
  layerCount: number;
  maxLayer: number;
}

