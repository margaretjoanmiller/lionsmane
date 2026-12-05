import { heyApiPlugin } from '@hey-api/vite-plugin';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import viteReact, { reactCompilerPreset } from '@vitejs/plugin-react';
import Icons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    tailwindcss(),
    Icons({ compiler: 'jsx', jsx: 'react' }),
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    heyApiPlugin({
      config: {
        input: {
          path: './api-1.json',
        },
        output: 'src/client',
        plugins: [
          {
            name: '@hey-api/client-fetch',
            runtimeConfigPath: './src/lib/client.ts',
          },
          { name: '@tanstack/react-query', queryKeys: true },
          'zod',
        ],
      },
    }),
    viteReact(),
    babel({
      presets: [reactCompilerPreset()],
    }),
  ],
});

export default config;
