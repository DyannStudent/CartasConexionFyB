/** @type {import('jest').Config} */
export default {
  testEnvironment: 'jsdom',
  roots: ['<rootDir>/src'],
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
  // Jest no entiende import.meta.env de Vite: el plugin lo convierte en process.env.
  transform: {
    '^.+\\.[jt]sx?$': [
      'babel-jest',
      {
        presets: [
          ['@babel/preset-env', { targets: { node: 'current' } }],
          ['@babel/preset-react', { runtime: 'automatic' }],
          '@babel/preset-typescript',
        ],
        plugins: ['babel-plugin-transform-vite-meta-env'],
      },
    ],
  },
  // Los imports de CSS no aportan nada a la prueba, se reemplazan por un objeto vacío.
  moduleNameMapper: {
    '\\.css$': 'identity-obj-proxy',
  },
};
