import { NextResponse } from 'next/server';
import { getDatabase, isMongoConfigured } from '@/lib/mongodb';

export async function GET() {
  try {
    if (!isMongoConfigured()) {
      return NextResponse.json({
        configured: false,
        message: 'MONGODB_URI is not configured in .env.local',
      });
    }

    const db = await getDatabase();
    // Quick ping command
    await db.command({ ping: 1 });
    const usersCount = await db.collection('users').countDocuments();

    return NextResponse.json({
      configured: true,
      connected: true,
      usersCount,
      database: db.databaseName,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        configured: isMongoConfigured(),
        connected: false,
        error: err instanceof Error ? err.message : 'Failed to connect to MongoDB',
      },
      { status: 500 }
    );
  }
}
