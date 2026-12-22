import { defineConfig } from 'vite';
import { nextDoor } from './plugins/next-door.ts';

export default defineConfig({
  appType: 'custom',
  cacheDir: '.vite',
  plugins: [nextDoor()],
  server: { host: '127.0.0.1', watch: { ignored: ['**/.worktrees/**', '**/.shots/**'] } },
  optimizeDeps: { entries: ['src/*.ts'] },
  worker: { format: 'es', plugins: () => [nextDoor()] },
  build: {
    manifest: true,
    target: 'es2022',
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        home: 'src/home.ts', case: 'src/case.ts', quick: 'src/quick.ts',
        'home-style': 'src/styles/home.css', 'case-style': 'src/styles/case.css', 'quick-style': 'src/styles/quick.css',
      },
    },
  },
});
