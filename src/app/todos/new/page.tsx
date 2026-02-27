'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { useToast } from '@/providers/ToastProvider';
import type { Todo } from '@/types';

interface CreateTodoResponse {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export function Page() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ title: '', description: '', dueDate: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const payload = {
      title: form.title,
      description: form.description || undefined,
      due_date: form.dueDate || undefined
    };

    const { data, error: apiError } = await api.post<CreateTodoResponse>('/api/todos', payload);
    if (apiError || !data) {
      setError(apiError || 'Failed to create todo');
      setLoading(false);
      return;
    }

    toast('Todo created successfully', 'success');
    router.push('/dashboard');
  };

  return (
    <div className="mx-auto max-w-2xl">
      <Card>
        <CardHeader>
          <h1 className="text-xl font-semibold">Create a new todo</h1>
          <p className="text-sm text-secondary">Add details and optional due date.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Title"
              name="title"
              value={form.title}
              onChange={handleChange('title')}
              required
            />
            <div className="space-y-1">
              <label htmlFor="description" className="block text-sm font-medium text-foreground">
                Description
              </label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange('description')}
                className="w-full rounded-md border border-border px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                rows={4}
              />
            </div>
            <Input
              label="Due date"
              name="dueDate"
              type="date"
              value={form.dueDate}
              onChange={handleChange('dueDate')}
            />
            {error && <p className="text-sm text-error">{error}</p>}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" loading={loading}>
                Create todo
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push('/dashboard')}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Page;
