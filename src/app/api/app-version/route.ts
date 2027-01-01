import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const SERVER_BUILD_ID = process.env.NEXT_PUBLIC_APP_BUILD_ID || 'dev';

export async function GET() {
  return NextResponse.json(
    {
      version: SERVER_BUILD_ID,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
        'CDN-Cache-Control': 'no-store',
        Pragma: 'no-cache',
        Expires: '0',
      },
    }
  );
}
