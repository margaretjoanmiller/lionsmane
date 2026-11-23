// Merged over the Nest CLI's rspack defaults; the factory keeps the ESM output
// settings the CLI computes, then adds a second entrypoint for the worker.
export default (defaults) => ({
  entry: { main: './src/main.ts', worker: './src/worker.ts' },
  output: { ...defaults.output, filename: '[name].js' },
});
