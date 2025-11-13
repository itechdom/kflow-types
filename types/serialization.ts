import { HybridConceptGraph } from './knowledge-graph';

/**
 * Convert Map to Record for JSON serialization
 */
export function mapToRecord<T>(map: Map<string, T>): Record<string, T> {
  return Object.fromEntries(map);
}

/**
 * Convert Record to Map for in-memory use
 */
export function recordToMap<T>(record: Record<string, T>): Map<string, T> {
  return new Map(Object.entries(record));
}

/**
 * Serialize HybridConceptGraph to JSON
 */
export function serializeHybridGraph(graph: HybridConceptGraph): any {
  return {
    id: graph.id,
    seedConceptId: graph.seedConceptId,
    createdAt: graph.createdAt,
    updatedAt: graph.updatedAt,
    model: graph.model,
    nodes: mapToRecord(graph.nodes),
    edges: mapToRecord(graph.edges),
    triples: mapToRecord(graph.triples),
    ontology: {
      entityTypes: mapToRecord(graph.ontology.entityTypes),
      relationshipTypes: mapToRecord(graph.ontology.relationshipTypes),
      constraints: {
        acyclic: graph.ontology.constraints.acyclic,
        required: mapToRecord(graph.ontology.constraints.required)
      }
    },
    adjacency: {
      children: Object.fromEntries(
        Array.from(graph.adjacency.children.entries()).map(([k, v]) => [k, Array.from(v)])
      ),
      parents: Object.fromEntries(
        Array.from(graph.adjacency.parents.entries()).map(([k, v]) => [k, Array.from(v)])
      ),
      prerequisites: Object.fromEntries(
        Array.from(graph.adjacency.prerequisites.entries()).map(([k, v]) => [k, Array.from(v)])
      )
    },
    layers: Object.fromEntries(
      Array.from(graph.layers.entries()).map(([k, v]) => [String(k), Array.from(v)])
    ),
    indexes: {
      byId: mapToRecord(graph.indexes.byId),
      byLayer: Object.fromEntries(
        Array.from(graph.indexes.byLayer.entries()).map(([k, v]) => [String(k), Array.from(v)])
      ),
      bySequence: Object.fromEntries(graph.indexes.bySequence.entries()),
      byRelationshipType: Object.fromEntries(
        Array.from(graph.indexes.byRelationshipType.entries()).map(([k, v]) => [k, Array.from(v)])
      ),
      byEntityType: Object.fromEntries(
        Array.from(graph.indexes.byEntityType.entries()).map(([k, v]) => [k, Array.from(v)])
      ),
      seedNode: graph.indexes.seedNode
    }
  };
}

