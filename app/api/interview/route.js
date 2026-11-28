import { NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/utils/db';
import { MockInterview } from '@/utils/schema';

export async function GET(request) {
  try {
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
