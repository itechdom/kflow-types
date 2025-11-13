import { HybridConceptGraph, ConceptNode, RelationshipType } from '../types/knowledge-graph';
import { GraphologyHybridGraph } from './graphology-adapter';

/**
 * Semantic graph query API
 * Uses Graphology algorithms when available for better performance
 */
export class SemanticGraphQuery {
  private graphologyGraph: GraphologyHybridGraph | null = null;

  constructor(private graph: HybridConceptGraph) {
    // Check if graph is Graphology-based
    if (graph instanceof GraphologyHybridGraph) {
      this.graphologyGraph = graph;
    }
  }
  
  /**
   * Find all prerequisites of a concept (including transitive)
   * Uses Graphology DFS when available for transitive traversal
   */
  findPrerequisites(conceptId: string, includeTransitive = true): ConceptNode[] {
    // Use Graphology DFS for transitive traversal if available
    if (this.graphologyGraph && includeTransitive) {
      const prerequisites = new Set<string>();
      const visited = new Set<string>();
      
      const traverse = (current: string) => {
        if (visited.has(current)) return;
        visited.add(current);
        
        const prereqs = this.graph.adjacency.prerequisites.get(current);
        if (prereqs) {
          for (const prereqId of prereqs) {
            prerequisites.add(prereqId);
            // Use Graphology DFS for deeper traversal
            this.graphologyGraph!.dfsTraverse(prereqId, (nodeId) => {
              if (this.graph.adjacency.prerequisites.has(nodeId)) {
                const nodePrereqs = this.graph.adjacency.prerequisites.get(nodeId);
                if (nodePrereqs) {
                  nodePrereqs.forEach(p => prerequisites.add(p));
                }
              }
            });
          }
        }
      };
      
      traverse(conceptId);
      
      return Array.from(prerequisites)
        .map(id => this.graph.nodes.get(id))
        .filter((node): node is ConceptNode => node !== undefined);
    }

    // Fallback to manual traversal
    const prerequisites = new Set<string>();
    const visited = new Set<string>();
    
    const traverse = (current: string) => {
      if (visited.has(current)) return;
      visited.add(current);
      
      const prereqs = this.graph.adjacency.prerequisites.get(current);
      if (prereqs) {
        for (const prereqId of prereqs) {
          prerequisites.add(prereqId);
          if (includeTransitive) {
            traverse(prereqId);
          }
        }
      }
    };
    
    traverse(conceptId);
    
    return Array.from(prerequisites)
      .map(id => this.graph.nodes.get(id))
      .filter((node): node is ConceptNode => node !== undefined);
  }
  
  /**
   * Find all concepts that build on a given concept
   */
  findBuildsOn(conceptId: string): ConceptNode[] {
    const buildsOn = new Set<string>();
    
    // Find edges where conceptId is the target (object) of buildsOn
    const edgeIds = this.graph.indexes.byRelationshipType.get('buildsOn') || new Set();
    for (const edgeId of edgeIds) {
      const edge = this.graph.edges.get(edgeId);
      if (edge && edge.to === conceptId && edge.predicate === 'buildsOn') {
        buildsOn.add(edge.from);
      }
    }
    
    return Array.from(buildsOn)
      .map(id => this.graph.nodes.get(id))
      .filter((node): node is ConceptNode => node !== undefined);
  }
  
  /**
   * Find learning path using prerequisiteOf relationships
   * Uses Graphology shortest path when available
   */
  findLearningPath(from: string, to: string): ConceptNode[] {
    // Use Graphology shortest path if available
    if (this.graphologyGraph) {
      const path = this.graphologyGraph.findShortestPath(from, to);
      if (path) {
        return path
          .map(id => this.graph.nodes.get(id))
          .filter((node): node is ConceptNode => node !== undefined);
      }
      return [];
    }

    // Fallback to BFS on prerequisiteOf edges
    const queue: string[] = [from];
    const visited = new Set<string>([from]);
    const parent = new Map<string, string>();
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      
      if (current === to) {
        // Reconstruct path
        const path: string[] = [];
        let node: string | undefined = to;
        while (node) {
          path.unshift(node);
          node = parent.get(node);
        }
        return path.map(id => this.graph.nodes.get(id)!).filter((node): node is ConceptNode => node !== undefined);
      }
      
      // Get all concepts that have current as prerequisite
      const edgeIds = this.graph.indexes.byRelationshipType.get('prerequisiteOf') || new Set();
      for (const edgeId of edgeIds) {
        const edge = this.graph.edges.get(edgeId);
        if (edge && edge.from === current) {
          const next = edge.to;
          if (!visited.has(next)) {
            visited.add(next);
            parent.set(next, current);
            queue.push(next);
          }
        }
      }
    }
    
    return [];
  }
  
  /**
   * Get all concepts in a layer
   */
  getConceptsInLayer(layer: number): ConceptNode[] {
    const nodeIds = this.graph.layers.get(layer) || new Set();
    return Array.from(nodeIds)
      .map(id => this.graph.nodes.get(id))
      .filter((node): node is ConceptNode => node !== undefined);
  }
  
  /**
   * Get seed concept
   */
  getSeedConcept(): ConceptNode | undefined {
    if (!this.graph.indexes.seedNode) return undefined;
    return this.graph.nodes.get(this.graph.indexes.seedNode);
  }
  
  /**
   * Find all concepts reachable from a given concept via any relationship
   * Uses Graphology BFS when available
   */
  findReachable(conceptId: string, relationshipType?: RelationshipType): ConceptNode[] {
    // Use Graphology BFS if available and no relationship filter
    if (this.graphologyGraph && !relationshipType) {
      const reachable = new Set<string>();
      this.graphologyGraph.bfsTraverse(conceptId, (nodeId) => {
        if (nodeId !== conceptId) {
          reachable.add(nodeId);
        }
      });
      
      return Array.from(reachable)
        .map(id => this.graph.nodes.get(id))
        .filter((node): node is ConceptNode => node !== undefined);
    }

    // Fallback to manual traversal
    const reachable = new Set<string>();
    const visited = new Set<string>();
    
    const traverse = (current: string) => {
      if (visited.has(current)) return;
      visited.add(current);
      reachable.add(current);
      
      // Get all edges from this node
      for (const [edgeId, edge] of this.graph.edges) {
        if (edge.from === current) {
          if (!relationshipType || edge.predicate === relationshipType) {
            traverse(edge.to);
          }
        }
        if (edge.to === current) {
          if (!relationshipType || edge.predicate === relationshipType) {
            traverse(edge.from);
          }
        }
      }
    };
    
    traverse(conceptId);
    reachable.delete(conceptId); // Exclude the starting concept
    
    return Array.from(reachable)
      .map(id => this.graph.nodes.get(id))
      .filter((node): node is ConceptNode => node !== undefined);
  }
  
  /**
   * Get children of a concept (concepts that build on it)
   */
  getChildren(conceptId: string): ConceptNode[] {
    const children = this.graph.adjacency.children.get(conceptId) || new Set();
    return Array.from(children)
      .map(id => this.graph.nodes.get(id))
      .filter((node): node is ConceptNode => node !== undefined);
  }
  
  /**
   * Get parents of a concept (concepts it builds on)
   */
  getParents(conceptId: string): ConceptNode[] {
    const parents = this.graph.adjacency.parents.get(conceptId) || new Set();
    return Array.from(parents)
      .map(id => this.graph.nodes.get(id))
      .filter((node): node is ConceptNode => node !== undefined);
  }
  
  /**
   * Get all layers in the graph
   */
  getLayers(): number[] {
    return Array.from(this.graph.layers.keys()).sort((a, b) => a - b);
  }
  
  /**
   * Find concept by ID
   */
  findById(conceptId: string): ConceptNode | undefined {
    return this.graph.nodes.get(conceptId);
  }
  
  /**
   * Find concept by name
   */
  findByName(name: string): ConceptNode | undefined {
    for (const [id, node] of this.graph.nodes) {
      if (node.name === name) {
        return node;
      }
    }
    return undefined;
  }
}

