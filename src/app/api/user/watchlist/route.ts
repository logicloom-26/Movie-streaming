import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, isMongoConfigured } from '@/lib/mongodb';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId is required' }, { status: 400 });
    }

    if (!isMongoConfigured()) {
      return NextResponse.json({ success: false, watchlist: [] });
    }

    const db = await getDatabase();
    const docs = await db
      .collection('watchlists')
      .find({ userId })
      .sort({ addedAt: -1 })
      .toArray();

    const watchlist = docs.map(d => d.media);
    return NextResponse.json({ success: true, watchlist });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, media } = body;

    if (!userId || !media || !media.id) {
      return NextResponse.json(
        { success: false, error: 'userId and valid media are required' },
        { status: 400 }
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json({ success: false, message: 'MongoDB not configured' });
    }

    const db = await getDatabase();
    await db.collection('watchlists').updateOne(
      { userId, 'media.id': media.id },
      {
        $set: {
          userId,
          media,
          addedAt: new Date(),
        },
      },
      { upsert: true }
    );

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');
    const mediaId = searchParams.get('mediaId');
    const clearAll = searchParams.get('clearAll') === 'true';

    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId is required' }, { status: 400 });
    }

    if (!isMongoConfigured()) {
      return NextResponse.json({ success: false });
    }

    const db = await getDatabase();
    const collection = db.collection('watchlists');

    if (clearAll) {
      await collection.deleteMany({ userId });
    } else if (mediaId) {
      await collection.deleteOne({ userId, 'media.id': mediaId });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}
