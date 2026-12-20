import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  outDir: 'lib',
  dts: true,
  clean: true,
  deps: {
    alwaysBundle: ['@kafka-ts/producer-commons'],
    neverBundle: ['fastify'],
  },
});
