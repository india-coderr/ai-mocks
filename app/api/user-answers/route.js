import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/utils/db';
import { UserAnswers } from '@/utils/schema';

export async function GET(request) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection not initialized. Please configure DATABASE_URL or NEXT_PUBLIC_DRIZZLE_DB_URL in environment variables.' },
        { status: 503 }
      );
    }
    const { searchParams } = new URL(request.url);
    const mockId = searchParams.get('mockId');

    if (!mockId) {
      return NextResponse.json(
        { error: 'Missing mockId parameter' },
        { status: 400 }
      );
    }

    const result = await db
      .select()
      .from(UserAnswers)
      .where(eq(UserAnswers.mockId, mockId))
      .orderBy(UserAnswers.id);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error('Failed to fetch user answers:', error);
    return NextResponse.json(
      { error: error?.message || 'Database query failed' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection not initialized. Please configure DATABASE_URL or NEXT_PUBLIC_DRIZZLE_DB_URL in environment variables.' },
        { status: 503 }
      );
    }
    const body = await request.json();
    const {
      mockId,
      question,
      correctAns,
      userAns,
      feedback,
      rating,
      userEmail,
      createdAt,
    } = body;

    if (!mockId || !question) {
      return NextResponse.json(
        { error: 'Missing mockId or question' },
        { status: 400 }
      );
    }

    const resp = await db
      .insert(UserAnswers)
      .values({
        mockId,
        question,
        correctAns: correctAns || '',
        userAns: userAns || '',
        feedback: feedback || '',
        rating: rating ? String(rating) : 'N/A',
        userEmail: userEmail || 'anonymous',
        createdAt: createdAt || '',
      })
      .returning({
        id: UserAnswers.id,
      });

    return NextResponse.json(resp, { status: 200 });
  } catch (error) {
    console.error('Failed to insert user answer:', error);
    return NextResponse.json(
      { error: error?.message || 'Database insert failed' },
      { status: 500 }
    );
  }
}
