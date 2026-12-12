import { ApolloDriver } from '@nestjs/apollo';
import type { ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLError } from 'graphql';
import type { ValidationRule } from 'graphql';
import type { IncomingMessage } from 'node:http';
import { workspaceSchema } from '../workspaces/workspaces.schema.ts';

const oneRootField: ValidationRule = context => ({
  OperationDefinition(operation) {
    const selections = operation.selectionSet.selections;
    if (selections.length !== 1 || selections[0].kind !== 'Field') {
      context.reportError(new GraphQLError('Request one top-level field per operation.', {
        nodes: operation,
      }));
    }
  },
});

export const graphqlConfig: ApolloDriverConfig = {
  driver: ApolloDriver,
  path: '/api/graphql',
  typeDefs: workspaceSchema,
  context: ({ req }: { req: IncomingMessage }) => ({ req }),
  playground: false,
  introspection: process.env.NODE_ENV !== 'production',
  includeStacktraceInErrorResponses: false,
  allowBatchedHttpRequests: false,
  maxRecursiveSelections: 1000,
  validationRules: [oneRootField],
};
