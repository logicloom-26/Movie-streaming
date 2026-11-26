import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDatabase, isMongoConfigured } from '@/lib/mongodb';
import { AVATAR_GRADIENTS } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, password } = body;

    const trimmedEmail = (email || '').trim().toLowerCase();
    const trimmedPassword = (password || '').trim();

    if (!trimmedEmail || !trimmedPassword) {
      return NextResponse.json(
        { success: false, error: 'Please provide both email and password.' },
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

    const userDoc = await usersCollection.findOne({ email: trimmedEmail });
    if (!userDoc) {
      return NextResponse.json(
        { success: false, error: 'No account found with this email. Please sign up!' },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(trimmedPassword, userDoc.password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, error: 'Incorrect password. Please try again.' },
        { status: 401 }
      );
    }

    const user = {
      id: userDoc._id.toString(),
      name: userDoc.name,
      email: userDoc.email,
      avatarColor: userDoc.avatarColor || AVATAR_GRADIENTS[0],
      createdAt:
        userDoc.createdAt instanceof Date
          ? userDoc.createdAt.getTime()
          : typeof userDoc.createdAt === 'number'
          ? userDoc.createdAt
          : Date.now(),
    };

    return NextResponse.json({ success: true, user });
  } catch (err: unknown) {
    console.error('Login API Error:', err);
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
