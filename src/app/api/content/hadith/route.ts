import { NextRequest } from 'next/server';
import { GET as listByType, POST as createByType } from '@/app/api/content/daily/[type]/route';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return listByType(req, { params: { type: 'hadith' } });
}

export async function POST(req: NextRequest) {
  return createByType(req, { params: { type: 'hadith' } });
}
