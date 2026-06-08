import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({

  plugins: [react()],

  resolve: {
    alias: {
      "@": "/src"
    }
  },

  server: {
    port: 5173
  },

  build: {

    rollupOptions: {

      input: {

        main: resolve(
          __dirname,
          "index.html"
        ),

        procure: resolve(
          __dirname,
          "procure.html"
        ),

        sync: resolve(
          __dirname,
          "sync.html"
        ),

        stock: resolve(
          __dirname,
          "stock.html"
        ),

        cycle: resolve(
          __dirname,
          "cycle.html"
        ),

        pxlauncher: resolve(
          __dirname,
          "pxlauncher.html"
        )

      }

    }

  }

});