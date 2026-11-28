/** @type {import('next').NextConfig} */
const nextConfig = {
  images: { unoptimized: true },
  // Prevent qpdf-wasm (Emscripten CJS bundle) from being bundled server-side
  serverExternalPackages: ['@neslinesli93/qpdf-wasm'],
  // Silence the "webpack config but no turbopack config" warning
  turbopack: {},
}

export default nextConfig
