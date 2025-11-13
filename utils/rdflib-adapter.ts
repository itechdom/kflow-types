import { Store, NamedNode, Statement, sym, SPARQLToQuery } from 'rdflib';
import { Triple, RelationshipType } from '../types/knowledge-graph';

/**
 * Adapter for rdflib Store that maintains our Triple interface
 * Provides SPARQL query support while keeping backward compatibility
 */
export class RdfLibTripleStore {
  private store: Store;
  private baseUri: string;

  constructor(baseUri: string = 'http://kflow.org/') {
    this.baseUri = baseUri;
    this.store = new Store();
  }

  /**
   * Add a triple to the store
   */
  addTriple(triple: Triple): void {
    const subject = sym(this.baseUri + triple.subject);
    const predicate = sym(this.baseUri + triple.predicate);
    const object = sym(this.baseUri + triple.object);
    
    const statement = new Statement(
      subject,
      predicate,
      object,
      triple.graph ? sym(this.baseUri + triple.graph) : undefined
    );
    
    this.store.add(statement);
  }

  /**
   * Add multiple triples
   */
  addTriples(triples: Triple[]): void {
    triples.forEach(triple => this.addTriple(triple));
  }

  /**
   * Get all triples matching a pattern
   */
  getTriples(pattern?: {
    subject?: string;
    predicate?: RelationshipType;
    object?: string;
  }): Triple[] {
    const statements = this.store.statementsMatching(
      pattern?.subject ? sym(this.baseUri + pattern.subject) : undefined,
      pattern?.predicate ? sym(this.baseUri + pattern.predicate) : undefined,
      pattern?.object ? sym(this.baseUri + pattern.object) : undefined,
      undefined // graph
    );

    return statements.map(stmt => ({
      subject: this.extractId(stmt.subject.value),
      predicate: this.extractId(stmt.predicate.value) as RelationshipType,
      object: this.extractId(stmt.object.value),
      graph: stmt.why ? this.extractId(stmt.why.value) : undefined
    }));
  }

  /**
   * Query using SPARQL
   * Note: rdflib's query method requires a Query object, not a string
   * This converts the SPARQL string to a Query object first
   * For full SPARQL support, use getStore() directly
   */
  querySparql(queryString: string, callback?: (bindings: any) => void): any[] {
    try {
      // Convert SPARQL string to Query object
      const query = SPARQLToQuery(queryString, false, this.store);
      
      if (!query) {
        console.error('Failed to parse SPARQL query');
        return [];
      }
      
      // rdflib Store.query() uses callbacks
      // The signature is: query(query, callback, errorCallback, fetcher)
      const results: any[] = [];
      this.store.query(
        query,
        (bindings: any) => {
          results.push(bindings);
          if (callback) callback(bindings);
        }
      );
      return results;
    } catch (error) {
      console.error('SPARQL query error:', error);
      return [];
    }
  }

  /**
   * Find all concepts that have a specific relationship
   */
  findRelated(subject: string, predicate: RelationshipType): string[] {
    const statements = this.store.statementsMatching(
      sym(this.baseUri + subject),
      sym(this.baseUri + predicate),
      undefined,
      undefined
    );

    return statements.map(stmt => this.extractId(stmt.object.value));
  }

  /**
   * Find all concepts that are related to a given concept (reverse lookup)
   */
  findRelatedReverse(object: string, predicate: RelationshipType): string[] {
    const statements = this.store.statementsMatching(
      undefined,
      sym(this.baseUri + predicate),
      sym(this.baseUri + object),
      undefined
    );

    return statements.map(stmt => this.extractId(stmt.subject.value));
  }

  /**
   * Get all triples as a Map (for backward compatibility)
   */
  toMap(): Map<string, Triple> {
    const triplesMap = new Map<string, Triple>();
    const statements = this.store.statements;

    statements.forEach((stmt, index) => {
      const triple: Triple = {
        subject: this.extractId(stmt.subject.value),
        predicate: this.extractId(stmt.predicate.value) as RelationshipType,
        object: this.extractId(stmt.object.value),
        graph: stmt.why ? this.extractId(stmt.why.value) : undefined
      };
      
      // Generate a key similar to our edge ID format
      const key = `${triple.subject}-${triple.predicate}-${triple.object}`;
      triplesMap.set(key, triple);
    });

    return triplesMap;
  }

  /**
   * Get the underlying rdflib Store for advanced operations
   */
  getStore(): Store {
    return this.store;
  }

  /**
   * Extract ID from URI
   */
  private extractId(uri: string): string {
    if (uri.startsWith(this.baseUri)) {
      return uri.substring(this.baseUri.length);
    }
    return uri;
  }

  /**
   * Clear all triples
   */
  clear(): void {
    this.store = new Store();
  }

  /**
   * Get count of triples
   */
  size(): number {
    return this.store.statements.length;
  }
}

