import { NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { db } from '@/utils/db';
import { UserSubscription } from '@/utils/schema';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get('userEmail');

    if (!userEmail) {
      return NextResponse.json({ plan: 'free' }, { status: 200 });
    }

    if (!db) {
      return NextResponse.json({ plan: 'free' }, { status: 200 });
    }

    const subscriptions = await db
      .select()
      .from(UserSubscription)
      .where(eq(UserSubscription.userEmail, userEmail))
      .orderBy(desc(UserSubscription.id));

    if (subscriptions && subscriptions.length > 0) {
      return NextResponse.json(subscriptions[0], { status: 200 });
    }

    return NextResponse.json({ plan: 'free' }, { status: 200 });
  } catch (error) {
    console.error('Failed to get subscription:', error);
    return NextResponse.json({ plan: 'free' }, { status: 200 });
  }
}
