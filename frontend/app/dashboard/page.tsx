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
    category: string;
    images: Array<{ image_path: string }>;
};

export default function DashboardPage() {
    const { isAuthenticated, isStudent, isAdmin, logout } = useAuth();
    const router = useRouter();
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated || !isStudent) return;
        let cancelled = false;
        api("/items/mine")
            .then((data) => { if (!cancelled) setItems(data); })
            .catch(() => { if (!cancelled) setItems([]); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [isAuthenticated, isStudent]);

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
    if (!isAuthenticated || !isStudent) return null;

    const openCount = items.filter((i) => i.status === "open").length;
    const claimedCount = items.filter((i) => i.status === "claimed").length;
    const resolvedCount = items.filter((i) => i.status === "resolved").length;

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">My Items</h1>
                    <p className="text-slate-600 mt-2">
                        Manage your lost and found reports.
                    </p>
                </div>
                <div className="flex gap-3 w-full lg:w-auto justify-end">
                    <Link href="/report-lost" className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm inline-flex items-center gap-2">
                        <span className="text-sm">&#128269;</span> Report Lost
                    </Link>
                    <Link href="/report-found" className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm inline-flex items-center gap-2">
                        <span className="text-sm">&#128206;</span> Report Found
                    </Link>
                    <button onClick={() => { logout(); router.push("/login"); }} className="bg-white text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm">
                        Sign out
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Items</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{items.length}</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Open</p>
                    <p className="text-3xl font-bold text-amber-700 mt-1">{openCount}</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Resolved</p>
                    <p className="text-3xl font-bold text-emerald-700 mt-1">{resolvedCount}</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">My Reports ({items.length})</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {items.length === 0 ? (
                        <div className="p-10 text-center">
                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                <span className="text-4xl">&#128189;</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">No items yet</h3>
                            <p className="text-slate-600 mb-6">
                                Report a lost or found item to get started.
                            </p>
                            <div className="flex gap-2 justify-center">
                                <Link href="/report-lost" className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors inline-block">
                                    Report Lost
                                </Link>
                                <Link href="/report-found" className="bg-white text-slate-700 px-6 py-2.5 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-50 transition-colors inline-block">
                                    Report Found
                                </Link>
                            </div>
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
                                        <p className="text-sm text-slate-600">{item.category.replace(/_/g, " ")} &#8226; {item.status}</p>
                                    </div>
                                </div>
                                <div className="text-right lg:text-left">
                                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                                        item.status === "open" ? "bg-amber-50 text-amber-700 border-amber-100" :
                                        item.status === "claimed" ? "bg-indigo-50 text-indigo-700 border-indigo-100" :
                                        "bg-green-50 text-green-700 border-green-100"
                                    } border`}>
                                        {item.status}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
