'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { api } from '@/lib/api';
import { useToast } from '@/providers/ToastProvider';
import type { Todo } from '@/types';

interface TodoResponse {
  item: Todo;
}

export function Page({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { toast } = useToast();
  const [todo, setTodo] = useState<Todo | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDelete, setShowDelete] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', completed: false });

  useEffect(() => {
    const fetchTodo = async () => {
      setLoading(true);
      const { data, error: apiError } = await api.get<Todo>('/api/todos/' + params.id);
      if (apiError || !data) {
        setError(apiError || 'Failed to load todo');
        setLoading(false);
        return;
      }
      setTodo(data);
      setForm({
        title: data.title,
        description: data.description || '',
        dueDate: data.dueDate ? data.dueDate.slice(0, 10) : '',
        completed: data.completed
      });
      setError(null);
      setLoading(false);
    };

    fetchTodo();
  }, [params.id]);

  const handleChange = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = field === 'completed' ? (event.target as HTMLInputElement).checked : event.target.value;
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      title: form.title,
      description: form.description || undefined,
      completed: form.completed,
      due_date: form.dueDate || undefined
    };

    const { data, error: apiError } = await api.put<Todo>('/api/todos/' + params.id, payload);
    if (apiError || !data) {
      setError(apiError || 'Failed to update todo');
      setSaving(false);
      return;
    }

    toast('Todo updated', 'success');
    setTodo(data);
    setSaving(false);
  };

  const handleDelete = async () => {
    const { error: apiError } = await api.delete('/api/todos/' + params.id);
    if (apiError) {
      setError(apiError || 'Failed to delete todo');
      setShowDelete(false);
      return;
    }
    toast('Todo deleted', 'success');
    router.push('/dashboard');
  };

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
          <h1 className="text-xl font-semibold">Todo details</h1>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-error">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!todo) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <h1 className="text-xl font-semibold">Todo details</h1>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-secondary">Todo not found.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card>
        <CardHeader className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold">Edit todo</h1>
            <p className="text-sm text-secondary">
              Created {todo.createdAt ? new Date(todo.createdAt).toLocaleDateString() : 'N/A'}
            </p>
          </div>
          <Badge variant={todo.completed ? 'success' : 'warning'}>
            {todo.completed ? 'Completed' : 'Pending'}
          </Badge>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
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
            <label className="flex items-center gap-2 text-sm font-medium text-foreground">
              <input
                type="checkbox"
                checked={form.completed}
                onChange={handleChange('completed')}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
              />
              Mark as completed
            </label>
            {error && <p className="text-sm text-error">{error}</p>}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" loading={saving}>
                Save changes
              </Button>
              <Button type="button" variant="outline" onClick={() => router.push('/dashboard')}>
                Back
              </Button>
              <Button type="button" variant="destructive" onClick={() => setShowDelete(true)}>
                Delete
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Modal open={showDelete} title="Delete todo" onClose={() => setShowDelete(false)}>
        <p className="text-sm text-secondary">Are you sure you want to delete this todo? This action cannot be undone.</p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setShowDelete(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}

export default Page;
