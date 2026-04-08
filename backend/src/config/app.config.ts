export default () => ({
  app: {
    name: process.env.APP_NAME ?? 'CampusHub',
    port: Number(process.env.PORT ?? 4000),
    apiPrefix: process.env.API_PREFIX ?? 'api/v1',
    baseUrl: process.env.APP_BASE_URL ?? 'http://localhost:4000',
  },
});
