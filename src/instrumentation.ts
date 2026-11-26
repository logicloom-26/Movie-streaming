export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { testMongoConnection } = await import('@/lib/mongodb');
    await testMongoConnection();
  }
}
