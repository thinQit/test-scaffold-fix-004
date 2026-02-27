import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { serializeTodo } from '@/lib/serializers';

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  completed: z.boolean().optional(),
  due_date: z.string().datetime().optional().nullable()
});

interface RouteParams {
  params: { id: string };
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const todo = await prisma.todo.findFirst({
      where: { id: params.id, userId: auth.sub }
    });

    if (!todo) {
      return NextResponse.json({ success: false, error: 'Todo not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: serializeTodo(todo) });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch todo' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const payload = updateSchema.parse(body);

    const existing = await prisma.todo.findFirst({ where: { id: params.id, userId: auth.sub } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Todo not found' }, { status: 404 });
    }

    const todo = await prisma.todo.update({
      where: { id: existing.id },
      data: {
        title: payload.title ?? existing.title,
        description: payload.description ?? existing.description,
        completed: payload.completed ?? existing.completed,
        dueDate: payload.due_date !== undefined ? (payload.due_date ? new Date(payload.due_date) : null) : existing.dueDate
      }
    });

    return NextResponse.json({ success: true, data: serializeTodo(todo) });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.errors[0]?.message || 'Invalid input' }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Failed to update todo' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const existing = await prisma.todo.findFirst({ where: { id: params.id, userId: auth.sub } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Todo not found' }, { status: 404 });
    }

    await prisma.todo.delete({ where: { id: existing.id } });

    return NextResponse.json({ success: true, data: null }, { status: 204 });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to delete todo' }, { status: 500 });
  }
}

export default GET;
