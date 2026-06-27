/** @type {import('next').NextConfig} */
const repoBasePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

const nextConfig = {
  // GitHub Pages 项目站：https://<user>.github.io/<repo>/
  output: process.env.GITHUB_PAGES === 'true' ? 'export' : undefined,
  basePath: repoBasePath,
  assetPrefix: repoBasePath ? `${repoBasePath}/` : undefined,
  trailingSlash: process.env.GITHUB_PAGES === 'true' ? true : undefined,
  // Next.js 16 开发模式下默认拦截非 localhost 来源的 JS/HMR 等资源请求。
  // 局域网访问时必须放行，否则 Dialog / Popover / Select 等客户端交互全部失效。
  allowedDevOrigins: [
    '0.0.0.0',
    '127.0.0.1',
    'localhost',
    '192.168.137.1', // Windows 移动热点
    '172.16.72.54',  // 当前 WiFi 局域网 IP（ipconfig 查看，变更后需同步修改）
    '192.168.*',     // 常见局域网段
    '10.*',
    '172.16.*',
  ],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
