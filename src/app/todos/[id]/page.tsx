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

  const handleSave = async
  // ... [truncated]
}