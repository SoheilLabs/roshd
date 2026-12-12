import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {VitePWA} from 'vite-plugin-pwa'
const base='/roshd/' // باید با نام مخزن GitHub یکی باشد
export default defineConfig({base,plugins:[react(),tailwind(),VitePWA({registerType:'autoUpdate',manifest:{name:'رُشد',short_name:'رُشد',lang:'fa',dir:'rtl',display:'standalone',background_color:'#faf9ff',theme_color:'#8b5cf6',id:base,start_url:base,scope:base,icons:[{src:'icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]}})]})
