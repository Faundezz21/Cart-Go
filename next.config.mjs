// configuracion de next: carpeta de compilacion visible y limite de subida de imagenes
const nextConfig = {
  distDir: 'build',
  poweredByHeader: false,
  experimental: {
    serverActions: { bodySizeLimit: '5mb' },
  },
};

export default nextConfig;
