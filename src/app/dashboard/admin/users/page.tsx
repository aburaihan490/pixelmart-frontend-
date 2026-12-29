'use client';

import { useCallback, useEffect, useState } from 'react';
import { Eye, ShieldBan, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState, PageHeader, StatusBadge } from '@/components/ui/Common';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/components/providers/AuthProvider';
import { adminApi, unwrapList } from '@/lib/api';
import { formatDate, getId } from '@/lib/utils';

interface AdminUserRow {
    _id?: string;
    id?: string;
    name: string;
    email: string;
    role: string;
    status: string;
    phone?: string;
    bio?: string;
    createdAt?: string;
}

export default function AdminUsersPage() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<AdminUserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<AdminUserRow | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await adminApi.users();
            setUsers(unwrapList(data).items as unknown as AdminUserRow[]);
        } catch {
            setUsers([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void Promise.resolve().then(load);
    }, [load]);

    const activeAdmins = users.filter((u) => u.role === 'admin' && u.status !== 'blocked');

    const changeRole = async (target: AdminUserRow, role: string) => {
        if (target.role === 'admin' && role !== 'admin' && activeAdmins.length <= 1) {
            toast.error('Cannot demote the only active admin account');
            return;
        }
        try {
            await adminApi.updateRole(getId(target), role);
            toast.success(`${target.name} is now ${role}`);
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Role update failed');
        }
    };

    const setBlock = async (target: AdminUserRow, block: boolean) => {
        if (target.role === 'admin' && block && activeAdmins.length <= 1) {
            toast.error('Cannot block the only active admin account');
            return;
        }
        try {
            if (block) await adminApi.blockUser(getId(target));
            else await adminApi.unblockUser(getId(target));
            toast.success(block ? 'User blocked' : 'User unblocked');
            await load();
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Action failed');
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader eyebrow="Admin" title="User Management" description="Change roles within the three allowed roles and block or unblock accounts." />

            {loading ? (
                <div className="h-64 animate-pulse rounded-2xl bg-surface-soft" />
            ) : users.length === 0 ? (
                <EmptyState title="No users found" description="Registered users will appear here." />
            ) : (
                <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Account Status</th>
                                <th>Registration Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => {
                                const id = getId(u);
                                const isSelf = id === currentUser?.id;
                                return (
                                    <tr key={id || u.email}>
                                        <td className="font-semibold">{u.name} {isSelf && <span className="text-xs text-primary">(you)</span>}</td>
                                        <td>{u.email}</td>
                                        <td>
                                            <select
                                                className="field-input !w-auto !py-1.5 !text-xs capitalize"
                                                value={u.role}
                                                onChange={(e) => void changeRole(u, e.target.value)}
                                                aria-label={`Change role for ${u.name}`}
                                            >
                                                {['buyer', 'seller', 'admin'].map((r) => <option key={r} value={r}>{r}</option>)}
                                            </select>
                                        </td>
                                        <td><StatusBadge status={u.status} /></td>
                                        <td>{formatDate(u.createdAt)}</td>
                                        <td>
                                            <div className="flex items-center gap-1">
                                                <button type="button" className="btn btn-ghost btn-sm !p-2" onClick={() => setSelected(u)} title="View details"><Eye size={15} /></button>
                                                {u.status === 'blocked' ? (
                                                    <button type="button" className="btn btn-outline btn-sm !px-2.5" onClick={() => void setBlock(u, false)} title="Unblock"><ShieldCheck size={15} /></button>
                                                ) : (
                                                    <button type="button" className="btn btn-danger btn-sm !px-2.5" onClick={() => void setBlock(u, true)} title="Block"><ShieldBan size={15} /></button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="User Details">
                {selected && (
                    <dl className="space-y-3 text-sm">
                        {[
                            ['Name', selected.name],
                            ['Email', selected.email],
                            ['Role', selected.role],
                            ['Status', selected.status],
                            ['Phone', selected.phone || '—'],
                            ['Bio', selected.bio || '—'],
                            ['Joined', formatDate(selected.createdAt)],
                        ].map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-4 border-b border-line pb-2">
                                <dt className="text-muted">{label}</dt>
                                <dd className="text-right font-medium capitalize">{value}</dd>
                            </div>
                        ))}
                    </dl>
                )}
            </Modal>
        </div>
    );
}
