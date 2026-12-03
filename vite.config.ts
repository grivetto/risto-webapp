import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { ordersApiPlugin } from './server/ordersPlugin';

export default defineConfig({
  plugins: [react(), ordersApiPlugin()],
});

