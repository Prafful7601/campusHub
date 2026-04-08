export default () => ({
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: Number(process.env.REDIS_PORT ?? 6379),
    password: process.env.REDIS_PASSWORD || undefined,
    db: Number(process.env.REDIS_DB ?? 0),
    deliveryAssignmentTtlSeconds: Number(
      process.env.DELIVERY_ASSIGNMENT_TTL_SECONDS ?? 60,
    ),
    deliveryMaxActiveJobs: Number(process.env.DELIVERY_MAX_ACTIVE_JOBS ?? 3),
  },
});
