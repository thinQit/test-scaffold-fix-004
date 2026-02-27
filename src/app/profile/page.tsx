'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { api } from '@/lib/api';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import type { User } from '@/types';

export function Page() {
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<User | null>(null);
  const [form, setForm] = useState({ name: '', password: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      const { data, error: apiError } = await api.get<User>('/api/me');
      if (apiError || !data) {
        setError(apiError || 'Failed to load profile');
        setLoading(false);
        return;
      }
      setProfile(data);
      setForm({ name: data.name, password: '' });
      setError(null);
      setLoading(false);
    };

    fetchProfile();
  }, []);

  const handleChange = (field: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name,
      password: form.password || undefined
    };

    const { data, error: apiError } = await api.put<User>('/api/me', payload);
    if (apiError || !data) {
      setError(apiError || 'Failed to update profile');
      setSaving(false);
      return;
    }

    setProfile(data);
    setUser(data);
    toast('Profile updated', 'success');
    setSaving(false);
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
          <h1 className="text-xl font-semibold">Profile</h1>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-error">{error}</p>
        </CardContent>
      </Card>
    );
  }

  if (!profile) {
    return (
      <Card className="mx-auto max-w-xl">
        <CardHeader>
          <h1 className="text-xl font-semibold">Profile</h1>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-secondary">Profile not available.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <Card>
        <CardHeader>
          <h1 className="text-xl font-semibold">Your profile</h1>
          <p className="text-sm text-secondary">Update your name or change your password.</p>
        </CardHeader>
        <CardContent>
          <div className="mb-4 rounded-md border border-border bg-muted p-3 text-sm text-secondary">
            <p>Email: <span className="font-medium text-foreground">{profile.email}</span></p>
            <p className="mt-1">Email updates are currently disabled.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Name"
              name="name"
              value={form.name}
              onChange={handleChange('name')}
              required
            />
            <Input
              label="New password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange('password')}
              helperText="Leave blank to keep your current password."
            />
            {error && <p className="text-sm text-error">{error}</p>}
            <Button type="submit" loading={saving}>
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Page;
