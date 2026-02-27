import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { authenticateRequest, hashPassword } from '@/lib/auth';
import { serializeUser } from '@/lib/serializers';

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  password: z.string().min(8).optional()
});

export async function GET(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({ where: { id: auth.sub } });
    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: serializeUser(user) });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const payload = updateSchema.parse(body);

    if (!payload.name && !payload.password) {
      return NextResponse.json({ success: false, error: 'No updates provided' }, { status: 400 });
    }

    const data: { name?: string; passwordHash?: string } = {};
    if (payload.name) data.name = payload.name;
    if (payload.password) data.passwordHash = await hashPassword(payload.password);

    const user = await prisma.user.update({
      where: { id: auth.sub },
      data
    });

    return NextResponse.json({ success: true, data: serializeUser(user) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.errors[0]?.message || 'Invalid input' }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Failed to update profile' }, { status: 500 });
  }
}

export default GET;
