'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

type Listing = {
    id: number;
    title: string;
    status: string;
    is_available: boolean;
    price_per_month: number | string;
    city: string;
    province: string;
    images: Array<{ image_path: string; is_primary: boolean }>;
    _count?: { rooms: number; };
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
    published: { label: 'Published', color: 'text-emerald-700', bg: 'bg-emerald-50' },
    draft: { label: 'Draft', color: 'text-slate-700', bg: 'bg-slate-50' },
    archived: { label: 'Archived', color: 'text-amber-700', bg: 'bg-amber-50' },
};

export default function LandlordPage() {
    const { user, isAuthenticated, isLandlord, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated) router.push("/login");
        else if (!isLandlord && user?.role !== 'admin') router.push("/dashboard");
    }, [isAuthenticated, isLandlord, user?.role, router]);

    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated || (!isLandlord && user?.role !== 'admin')) return;
        let cancelled = false;
        api<{ data: Listing[] }>("/listings/mine")
            .then((d) => { if (!cancelled) setListings(d.data); })
            .catch(() => { if (!cancelled) setListings([]); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [isAuthenticated, isLandlord, user?.role]);

    if (!isAuthenticated) return null;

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

    const publishedCount = listings.filter(l => l.status === 'published').length;
    const totalRooms = listings.reduce((sum, l) => sum + (l._count?.rooms || 0), 0);

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Manage Listings</h1>
                    <p className="text-slate-600 mt-2">
                        Welcome back, {user?.name}! Manage your boarding house and dorm listings.
                    </p>
                </div>
                <div className="flex gap-3 w-full lg:w-auto justify-end">
                    <Link href="/listings/create" className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm inline-flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Add Listing
                    </Link>
                    <button onClick={() => { logout(); router.push("/login"); }} className="bg-white text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm">
                        Sign out
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Total Listings</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{listings.length}</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Published</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{publishedCount}</p>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">Rooms Listed</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{totalRooms}</p>
                </div>
            </div>

            {/* Listings table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">My Properties ({listings.length})</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {listings.length === 0 ? (
                        <div className="p-10 text-center">
                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                <span className="text-4xl">🏠</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">No properties yet</h3>
                            <p className="text-slate-600 mb-6">
                                You haven't listed any properties yet. Add your first listing to start renting.
                            </p>
                            <Link href="/listings/create" className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors inline-block">
                                Add Your First Listing
                            </Link>
                        </div>
                    ) : (
                        listings.map((l) => {
                            const cfg = STATUS_CONFIG[l.status] ?? STATUS_CONFIG.draft;
                            return (
                                <div key={l.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-xl border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                                            🏠
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">{l.title}</h3>
                                            <p className="text-sm text-slate-600">{l.city}, {l.province} • ₱{Number(l.price_per_month).toLocaleString()}/mo</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 w-full lg:w-auto justify-end">
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-semibold ${cfg.bg} ${cfg.color} border`}>
                                            {cfg.label}
                                        </span>
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-semibold ${
                                            l.is_available ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
                                        } border`}>
                                            {l.is_available ? 'Available' : 'Unavailable'}
                                        </span>
                                        <Link
                                            href={`/listings/${l.id}/edit`}
                                            className="text-sm text-indigo-600 font-medium hover:underline transition-colors"
                                        >
                                            Edit
                                        </Link>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}
