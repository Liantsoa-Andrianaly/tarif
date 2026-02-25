import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// export default defineConfig({
//   plugins: [react()],
//   server: {
//     proxy: {
//       '/api': {
//         target: 'http://localhost:8000',
//         changeOrigin: true,
//       },
//     },
//   },
// });

// //BUILD REACT
export default defineConfig({
  plugins: [react()],
    server: {
    proxy: {
      '/static': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
