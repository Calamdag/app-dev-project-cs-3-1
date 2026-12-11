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

export default function LandlordPage() {
    const { user, isAuthenticated, isLandlord, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated) router.push("/login");
        else if (!isLandlord && user?.role !== 'admin') router.push("/dashboard");
    }, [isAuthenticated, isLandlord, user?.role, router]);

    if (!isAuthenticated) return null;

    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isLandlord && user?.role !== 'admin') return;
        let cancelled = false;
        api<{ data: Listing[] }>("/listings/mine")
            .then((d) => { if (!cancelled) setListings(d.data); })
            .catch(() => { if (!cancelled) setListings([]); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [isLandlord, user?.role]);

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

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Manage Listings</h1>
                    <p className="text-slate-600 mt-1">
                        Welcome back, {user?.name}! Manage your boarding house and dorm listings.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href="/listings/create" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">
                        + Add Listing
                    </Link>
                    <button onClick={() => { logout(); router.push("/login"); }} className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700">
                        Sign out
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">My Properties ({listings.length})</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {listings.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                            You haven't listed any properties yet.
                            <br />
                            <Link href="/listings/create" className="text-indigo-600 font-medium hover:underline mt-2 inline-block">Add your first listing</Link>
                        </div>
                    ) : (
                        listings.map((l) => (
                            <div key={l.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-lg border border-slate-200 bg-slate-100 flex items-center justify-center text-slate-500">
                                        🏠
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900">{l.title}</h3>
                                        <p className="text-sm text-slate-600">{l.city}, {l.province} • ₱{Number(l.price_per_month).toLocaleString()}/mo</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                                        l.status === 'published' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                        l.status === 'draft' ? 'bg-slate-100 text-slate-700 border-slate-200' :
                                        'bg-amber-50 text-amber-700 border-amber-100'
                                    } border`}>
                                        {l.status}
                                    </span>
                                    <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                                        l.is_available ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
                                    } border`}>
                                        {l.is_available ? 'Available' : 'Unavailable'}
                                    </span>
                                    <Link
                                        href={`/listings/${l.id}/edit`}
                                        className="text-sm text-indigo-600 hover:underline font-medium"
                                    >
                                        Edit
                                    </Link>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
