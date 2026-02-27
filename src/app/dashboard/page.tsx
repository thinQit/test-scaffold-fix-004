'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { api } from '@/lib/api';
import type { Todo } from '@/types';

interface TodoResponse {
  items: Todo[];
  total?: number;
}

type Filter = 'all' | 'completed' | 'pending';

export function Page() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    const fetchTodos = async () => {
      setLoading(true);
      const { data, error: apiError } = await api.get<TodoResponse>('/api/todos');
      if (apiError || !data) {
        setError(apiError || 'Failed to load todos');
        setLoading(false);
        return;
      }
      setTodos(data.items || []);
      setError(null);
      setLoading(false);
    };

    fetchTodos();
  }, []);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [todos]);

  const filteredTodos = useMemo(() => {
    if (filter === 'completed') return todos.filter(todo => todo.completed);
    if (filter === 'pending') return todos.filter(todo => !todo.completed);
    return todos;
  }, [todos, filter]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  if (error) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <h1 className="text-xl font-semibold">Dashboard</h1>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-error">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!todos.length) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <h1 className="text-xl font-semibold">Dashboard</h1>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-secondary">No todos yet. Create your first task to get started.</p>
          <Button asChild>
            <Link href="/todos/new" className="block">Create a todo</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-secondary">Track your tasks and stay on top of deadlines.</p>
        </div>
        <Button asChild>
          <Link href="/todos/new" className="block">New todo</Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="space-y-1">
            <p className="text-sm text-secondary">Total</p>
            <p className="text-2xl font-semibold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1">
            <p className="text-sm text-secondary">Completed</p>
            <p className="text-2xl font-semibold">{stats.completed}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1">
            <p className="text-sm text-secondary">Pending</p>
            <p className="text-2xl font-semibold">{stats.pending}</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2">
        {(['all', 'pending', 'completed'] as Filter[]).map(option => (
          <Button
            key={option}
            variant={filter === option ? 'primary' : 'outline'}
            size="sm"
            onClick={() => setFilter(option)}
          >
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filteredTodos.map(todo => (
          <Card key={todo.id}>
            <CardHeader className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">{todo.title}</h2>
                <p className="text-sm text-secondary">
                  Due: {todo.dueDate ? new Date(todo.dueDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <Badge variant={todo.completed ? 'success' : 'warning'}>
                {todo.completed ? 'Completed' : 'Pending'}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-secondary">
                {todo.description || 'No description provided.'}
              </p>
              <div className="flex items-center justify-between text-xs text-secondary">
                <span>Created {todo.createdAt ? new Date(todo.createdAt).toLocaleDateString() : 'N/A'}</span>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/todos/${todo.id}`} className="block">View & edit</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default Page;
