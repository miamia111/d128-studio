import { defineConfig } from 'vite';
export default defineConfig({base:'./',build:{rollupOptions:{output:{manualChunks(id){
  if(id.includes('three.core.js'))return 'three-core';
  if(id.includes('/node_modules/three/'))return 'three';
  if(id.includes('/node_modules/react')||id.includes('/node_modules/scheduler/'))return 'react';
}}}}});
