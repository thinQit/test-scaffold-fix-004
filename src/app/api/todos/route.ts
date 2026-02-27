import { NextResponse, NextRequest } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { authenticateRequest } from '@/lib/auth';
import { serializeTodo } from '@/lib/serializers';

const createSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  due_date: z.string().datetime().optional()
});

export async function GET(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const completedParam = searchParams.get('completed');
    const limitParam = searchParams.get('limit');
    const offsetParam = searchParams.get('offset');

    const limit = Math.min(Number(limitParam || 20), 100);
    const offset = Number(offsetParam || 0);

    const completed = completedParam === 'true' ? true : completedParam === 'false' ? false : undefined;

    const where = {
      userId: auth.sub,
      ...(completed !== undefined ? { completed } : {})
    };

    const [items, total] = await Promise.all([
      prisma.todo.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit
      }),
      prisma.todo.count({ where })
    ]);

    const page = Math.floor(offset / limit) + 1;
    const totalPages = Math.ceil(total / limit) || 1;

    return NextResponse.json({
      success: true,
      data: {
        items: items.map(serializeTodo),
        total,
        page,
        limit,
        totalPages
      }
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to fetch todos' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = authenticateRequest(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const payload = createSchema.parse(body);

    const todo = await prisma.todo.create({
      data: {
        userId: auth.sub,
        title: payload.title,
        description: payload.description,
        dueDate: payload.due_date ? new Date(payload.due_date) : null
      }
    });

    return NextResponse.json({ success: true, data: serializeTodo(todo) }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: error.errors[0]?.message || 'Invalid input' }, { status: 400 });
    }
    return NextResponse.json({ success: false, error: 'Failed to create todo' }, { status: 500 });
  }
}

export default GET;
