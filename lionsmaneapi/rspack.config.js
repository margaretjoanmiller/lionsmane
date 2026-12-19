// Merged over the Nest CLI's rspack defaults; the factory keeps the ESM output
// settings the CLI computes, then adds entrypoints for the worker and the OpenAPI emit script
// (it must go through this build so SWC emits the decorator metadata Nest DI needs).
export default (defaults) => ({
  entry: {
    main: './src/main.ts',
    worker: './src/worker.ts',
    migrate: './src/migrate.ts',
    'emit-openapi': './scripts/emit-openapi.ts',
  },
  output: { ...defaults.output, filename: '[name].js' },
});
