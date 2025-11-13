import { LearningPathOntology, RelationshipTypeDefinition, EntityTypeDefinition } from '../types/knowledge-graph';

/**
 * Default learning path ontology
 */
export const defaultLearningPathOntology: LearningPathOntology = {
  entityTypes: new Map<string, EntityTypeDefinition>([
    ['Concept', {
      properties: ['name', 'description', 'layer', 'difficulty', 'sequence', 'lesson', 'focus'],
      required: ['name', 'description']
    }]
  ]),
  
  relationshipTypes: new Map<string, RelationshipTypeDefinition>([
    ['prerequisiteOf', {
      domain: 'Concept',
      range: 'Concept',
      meaning: 'Must learn subject before object',
      transitive: true,
      acyclic: true
    }],
    ['buildsOn', {
      domain: 'Concept',
      range: 'Concept',
      meaning: 'Object extends knowledge from subject',
      transitive: true,
      acyclic: true
    }],
    ['partOf', {
      domain: 'Concept',
      range: 'Concept',
      meaning: 'Subject is a subtopic of object',
      transitive: true,
      acyclic: true
    }],
    ['relatesTo', {
      domain: 'Concept',
      range: 'Concept',
      meaning: 'Subject and object are related topics',
      transitive: false,
      acyclic: false
    }]
  ]),
  
  constraints: {
    acyclic: ['prerequisiteOf', 'buildsOn', 'partOf'],
    required: new Map([
      ['Concept', ['name', 'description']]
    ])
  }
};

