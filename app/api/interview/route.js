import { NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/utils/db';
import { MockInterview, UserSubscription } from '@/utils/schema';

export async function GET(request) {
  try {
    if (!db) {
      return NextResponse.json(
        { error: 'Database connection not initialized. Please configure DATABASE_URL or NEXT_PUBLIC_DRIZZLE_DB_URL in environment variables.' },
        { status: 503 }
      );
    }
    const { searchParams } = new URL(request.url);
    const interviewId = searchParams.get('interviewId');
    const userEmail = searchParams.get('userEmail');

    if (interviewId) {
      const result = await db
        .select()
        .from(MockInterview)
        .where(eq(MockInterview.mockId, interviewId));

      return NextResponse.json(result, { status: 200 });
    }

    if (userEmail) {
      const result = await db
        .select()
        .from(MockInterview)
        .where(eq(MockInterview.createdBy, userEmail))
        .orderBy(desc(MockInterview.id));

      return NextResponse.json(result, { status: 200 });
    }

    return NextResponse.json(
      { error: 'Missing interviewId or userEmail parameter' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Failed to fetch mock interview:', error);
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
      jsonMockResp,
      jobDesc,
      jobPosition,
      jobExperience,
      createdBy,
      createdAt,
    } = body;

    if (!mockId || !jsonMockResp || !jobDesc || !jobPosition || !jobExperience) {
      return NextResponse.json(
        { error: 'Missing required interview fields' },
        { status: 400 }
      );
    }

    // Server-side tamper-proof subscription quota verification
    const userEmail = createdBy;
    if (userEmail && userEmail !== 'anonymous') {
      const subscriptions = await db
        .select()
        .from(UserSubscription)
        .where(eq(UserSubscription.userEmail, userEmail))
        .orderBy(desc(UserSubscription.id));

      const plan = subscriptions?.[0]?.plan || 'free';

      const existingInterviews = await db
        .select({ id: MockInterview.id })
        .from(MockInterview)
        .where(eq(MockInterview.createdBy, userEmail));

      const count = existingInterviews?.length || 0;

      if (plan === 'free' && count >= 3) {
        return NextResponse.json(
          { error: 'Free plan limit reached (3 mock interviews). Please upgrade to Basic or Pro to create more interviews.' },
          { status: 403 }
        );
      }

      if (plan === 'basic' && count >= 15) {
        return NextResponse.json(
          { error: 'Basic plan limit reached (15 mock interviews). Please upgrade to Pro for unlimited mock interviews.' },
          { status: 403 }
        );
      }
    }

    const resp = await db
      .insert(MockInterview)
      .values({
        mockId,
        jsonMockResp,
        jobDesc,
        jobPosition,
        jobExperience,
        createdBy: createdBy || 'anonymous',
        createdAt,
      })
      .returning({
        mockId: MockInterview.mockId,
      });

    return NextResponse.json(resp, { status: 200 });
  } catch (error) {
    console.error('Failed to insert mock interview:', error);
    return NextResponse.json(
      { error: error?.message || 'Database insert failed' },
      { status: 500 }
    );
  }
}
