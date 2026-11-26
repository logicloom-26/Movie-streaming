import { NextRequest, NextResponse } from 'next/server';
import { getDatabase, isMongoConfigured } from '@/lib/mongodb';
import { sendSuggestionEmail } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, type = 'movie', language = 'Hindi Dubbed', description = '', userEmail = '', userName = '' } = body;

    const trimmedTitle = (title || '').trim();
    const trimmedDesc = (description || '').trim();

    if (!trimmedTitle || trimmedTitle.length < 2) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid movie or series title.' },
        { status: 400 }
      );
    }

    const submissionDate = new Date();
    let savedToDb = false;
    let requestId = '';

    // 1. Store in MongoDB 'movie_requests' collection if configured
    if (isMongoConfigured()) {
      try {
        const db = await getDatabase();
        const result = await db.collection('movie_requests').insertOne({
          title: trimmedTitle,
          type,
          language,
          description: trimmedDesc,
          userEmail: (userEmail || '').trim(),
          userName: (userName || '').trim(),
          status: 'pending',
          createdAt: submissionDate,
        });
        savedToDb = true;
        requestId = result.insertedId.toString();
      } catch (dbErr) {
        console.warn('Could not save request to MongoDB:', dbErr);
      }
    }

    // 2. Deliver notification directly to Gmail
    const emailResult = await sendSuggestionEmail({
      title: trimmedTitle,
      type,
      language,
      description: trimmedDesc,
      userEmail: userEmail ? userEmail.trim() : undefined,
      userName: userName ? userName.trim() : undefined,
      submittedAt: submissionDate,
    });

    return NextResponse.json({
      success: true,
      savedToDb,
      emailSent: emailResult.sent,
      requestId,
      message: 'Thank you! Your request has been submitted and sent to the administrator.',
    });
  } catch (err: unknown) {
    console.error('Suggestion submission error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Failed to submit suggestion.',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    if (!isMongoConfigured()) {
      return NextResponse.json({ success: true, requests: [] });
    }

    const db = await getDatabase();
    const requests = await db
      .collection('movie_requests')
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return NextResponse.json({ success: true, requests });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Database error' },
      { status: 500 }
    );
  }
}
