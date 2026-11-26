import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDatabase, isMongoConfigured } from '@/lib/mongodb';
import { AVATAR_GRADIENTS } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, password } = body;

    const trimmedName = (name || '').trim();
    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    if (!trimmedName || trimmedName.length < 2) {
      return NextResponse.json(
        { success: false, error: 'Name must be at least 2 characters.' },
        { status: 400 }
      );
    }

    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      return NextResponse.json(
        { success: false, error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (!trimmedPassword || trimmedPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            'MongoDB is not configured on the server. Please set MONGODB_URI in your .env.local file.',
        },
        { status: 503 }
      );
    }

    const db = await getDatabase();
    const usersCollection = db.collection('users');

    // Check if user already exists
    const existing = await usersCollection.findOne({ email: trimmedEmail });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists. Try signing in!' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(trimmedPassword, 10);
    const randomGradient =
      AVATAR_GRADIENTS[Math.floor(Math.random() * AVATAR_GRADIENTS.length)];

    const now = new Date();
    const result = await usersCollection.insertOne({
      name: trimmedName,
      email: trimmedEmail,
      password: hashedPassword,
      avatarColor: randomGradient,
      createdAt: now,
      updatedAt: now,
    });

    const user = {
      id: result.insertedId.toString(),
      name: trimmedName,
      email: trimmedEmail,
      avatarColor: randomGradient,
      createdAt: now.getTime(),
    };

    return NextResponse.json({ success: true, user }, { status: 201 });
  } catch (err: unknown) {
    console.error('Registration API Error:', err);
    return NextResponse.json(
      {
        success: false,
        error:
          err instanceof Error
            ? err.message
            : 'Internal server error while connecting to MongoDB.',
      },
      { status: 500 }
    );
  }
}
