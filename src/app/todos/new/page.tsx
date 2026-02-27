'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { useToast } from '@/providers/ToastProvider';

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

    const { data, error: apiError } = await api.post('/api/todos', payload);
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
              value={form.title}
              onChange={handleChange('title')}
              required
            />
            <Input
              label="Description"
              value={form.description}
              onChange={handleChange('description')}
            />
            <Input
              label="Due Date"
              type="date"
              value={form.dueDate}
              onChange={handleChange('dueDate')}
            />
            {error && <p className="text-red-500">{error}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Todo'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
