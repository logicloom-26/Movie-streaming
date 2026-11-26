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
      return NextResponse.json({ success: false, history: [] });
    }

    const db = await getDatabase();
    const historyDocs = await db
      .collection('watch_history')
      .find({ userId })
      .sort({ updatedAt: -1 })
      .limit(30)
      .toArray();

    const history = historyDocs.map(doc => ({
      id: doc.id || doc.media?.id,
      media: doc.media,
      season: doc.season || 1,
      episode: doc.episode || 1,
      progressSeconds: doc.progressSeconds || 0,
      durationSeconds: doc.durationSeconds || 1,
      updatedAt:
        doc.updatedAt instanceof Date
          ? doc.updatedAt.getTime()
          : typeof doc.updatedAt === 'number'
          ? doc.updatedAt
          : Date.now(),
    }));

    return NextResponse.json({ success: true, history });
  } catch (err: unknown) {
    console.error('Fetch history error:', err);
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, media, progressSeconds, durationSeconds, season, episode } = body;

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
    const historyCollection = db.collection('watch_history');

    const filter = { userId, 'media.id': media.id };
    const update = {
      $set: {
        userId,
        id: media.id,
        media,
        season: season || 1,
        episode: episode || 1,
        progressSeconds: Math.floor(Math.max(0, progressSeconds || 0)),
        durationSeconds: Math.floor(durationSeconds || 1),
        updatedAt: new Date(),
      },
    };

    await historyCollection.updateOne(filter, update, { upsert: true });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('Save history error:', err);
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
    const historyCollection = db.collection('watch_history');

    if (clearAll) {
      await historyCollection.deleteMany({ userId });
    } else if (mediaId) {
      await historyCollection.deleteOne({ userId, 'media.id': mediaId });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}
