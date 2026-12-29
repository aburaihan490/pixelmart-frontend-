'use client';

import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AuthGuard } from '@/components/auth/AuthGuard';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHeader, StatusBadge } from '@/components/ui/Common';
import { useAuth } from '@/components/providers/AuthProvider';
import { userApi } from '@/lib/api';
import { authClient } from '@/lib/auth.client';
import { dashboardPathFor } from '@/lib/utils';
import Link from 'next/link';

function ProfileContent() {
    const { user, refresh } = useAuth();
    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [bio, setBio] = useState(user?.bio || '');
    const [image, setImage] = useState(user?.image || '');
    const [saving, setSaving] = useState(false);

    if (!user) return null;

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        try {
            await authClient.updateUser({
                name: name.trim(),
                image: image.trim() || undefined,
            });
            await userApi.updateMe({
                name: name.trim(),
                phone: phone.trim(),
                bio: bio.trim(),
                image: image.trim() || undefined,
            });
            await refresh();
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : 'Could not update profile',
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="container-page py-12 md:py-16">
            <PageHeader
                eyebrow="Account"
                title="My Profile"
                description="Update your personal details. Role and account status are managed by administrators."
            />
            <div className="mt-10 grid gap-8 lg:grid-cols-[0.75fr_1.25fr]">
                <div className="card-surface h-fit p-6 text-center">
                    <div className="mx-auto flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl bg-primary-soft font-display text-3xl font-bold text-primary">
                        {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.image}
                                alt={user.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            user.name.charAt(0).toUpperCase()
                        )}
                    </div>
                    <h2 className="mt-4 font-display text-xl font-bold">{user.name}</h2>
                    <p className="mt-1 text-sm text-muted">{user.email}</p>
                    <div className="mt-4 flex justify-center gap-2">
                        <span className="badge bg-primary-soft text-primary capitalize">
                            {user.role}
                        </span>
                        <StatusBadge status={user.status} />
                    </div>
                    <Link
                        href={dashboardPathFor(user.role)}
                        className="btn btn-outline btn-block mt-6"
                    >
                        Open Dashboard
                    </Link>
                </div>

                <form onSubmit={submit} className="card-surface space-y-5 p-7">
                    <h2 className="font-display text-lg font-bold">Edit Details</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="field-label" htmlFor="profile-name">
                                Name
                            </label>
                            <input
                                id="profile-name"
                                required
                                className="field-input"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="field-label" htmlFor="profile-email">
                                Email (read-only)
                            </label>
                            <input
                                id="profile-email"
                                className="field-input bg-surface-soft"
                                value={user.email}
                                disabled
                            />
                        </div>
                    </div>
                    <div>
                        <label className="field-label" htmlFor="profile-image">
                            Profile photo URL
                        </label>
                        <input
                            id="profile-image"
                            type="url"
                            className="field-input"
                            value={image}
                            onChange={(e) => setImage(e.target.value)}
                            placeholder="https://…"
                        />
                    </div>
                    <div>
                        <label className="field-label" htmlFor="profile-phone">
                            Phone
                        </label>
                        <input
                            id="profile-phone"
                            className="field-input"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+880 …"
                        />
                    </div>
                    <div>
                        <label className="field-label" htmlFor="profile-bio">
                            Bio
                        </label>
                        <textarea
                            id="profile-bio"
                            rows={4}
                            className="field-input resize-y"
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Tell the community about yourself"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={saving}
                        className="btn btn-primary"
                    >
                        {saving ? 'Saving…' : 'Save Changes'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default function ProfilePage() {
    return (
        <PublicShell>
            <AuthGuard>
                <ProfileContent />
            </AuthGuard>
        </PublicShell>
    );
}
