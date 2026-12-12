'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

type Item = {
    id: number;
    title: string;
    type: string;
    status: string;
    user: { name: string; };
    images: Array<{ image_path: string }>;
};

type Stats = {
    total_items: number;
    open_items: number;
    claimed_items: number;
    resolved_items: number;
    total_users: number;
    total_students: number;
};

export default function AdminPage() {
    const { isAuthenticated, isAdmin, logout } = useAuth();
    const router = useRouter();
    const [stats, setStats] = useState<Stats | null>(null);
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated || !isAdmin) return;
        let cancelled = false;
        Promise.all([
            api<Stats>("/admin/stats"),
            api<{ data: Item[] }>("/admin/items"),
        ])
            .then(([s, i]) => { if (!cancelled) { setStats(s); setItems(i.data); } })
            .catch(() => { if (!cancelled) setLoading(false); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [isAuthenticated, isAdmin]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto py-12 px-4 text-center">
                <div className="flex justify-center space-x-2">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }
    if (!isAuthenticated || !isAdmin) return null;

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
                    <p className="text-slate-600 mt-2">
                        Oversee lost and found items on campus.
                    </p>
                </div>
                <button onClick={() => { logout(); router.push("/login"); }} className="bg-white text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm">
                    Sign out
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Items</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.total_items ?? 0}</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Open</p>
                    <p className="text-3xl font-bold text-amber-700 mt-1">{stats?.open_items ?? 0}</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Resolved</p>
                    <p className="text-3xl font-bold text-emerald-700 mt-1">{stats?.resolved_items ?? 0}</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">All Items</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {items.length === 0 ? (
                        <div className="p-10 text-center text-slate-500">
                            No items reported yet.
                        </div>
                    ) : (
                        items.map((item) => (
                            <div key={item.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                        {item.type === "lost" ? "&#128269;" : "&#128206;"}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900">{item.title}</h3>
                                        <p className="text-sm text-slate-600">{item.user.name}</p>
                                    </div>
                                </div>
                                <div className="text-right lg:text-left">
                                    <button
                                        onClick={() => {
                                            if (confirm("Mark this item as resolved?")) {
                                                api(`/admin/items/${item.id}/resolve`, {
                                                    method: "PUT",
                                                    body: JSON.stringify({ status: "resolved" }),
                                                }).then(() => window.location.reload());
                                            }
                                        }}
                                        className={`px-3 py-1 rounded-md text-xs font-bold ${
                                            item.status === "resolved"
                                                ? "bg-green-100 text-green-700 border-green-100"
                                                : "bg-indigo-50 text-indigo-700 border-indigo-100"
                                        } border`}
                                    >
                                        {item.status === "resolved" ? "Resolved" : "Mark Resolved"}
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
