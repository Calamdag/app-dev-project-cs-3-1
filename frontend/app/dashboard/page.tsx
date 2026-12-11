'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

type Booking = {
    id: number;
    status: string;
    message?: string | null;
    move_in_date?: string | null;
    created_at: string;
    listing: {
        id: number;
        title: string;
        price_per_month: number | string;
        city: string;
        province: string;
        images: Array<{ image_path: string; is_primary: boolean }>;
    };
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
    pending: { label: 'Pending', color: 'text-amber-700', bg: 'bg-amber-50' },
    approved: { label: 'Approved', color: 'text-emerald-700', bg: 'bg-emerald-50' },
    rejected: { label: 'Rejected', color: 'text-red-700', bg: 'bg-red-50' },
    cancelled: { label: 'Cancelled', color: 'text-slate-700', bg: 'bg-slate-50' },
    completed: { label: 'Completed', color: 'text-indigo-700', bg: 'bg-indigo-50' },
};

export default function DashboardPage() {
    const { user, isAuthenticated, isStudent, isLandlord, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated) router.push("/login");
        else if (isLandlord) router.push("/landlord");
    }, [isAuthenticated, isLandlord, router]);

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated || !isStudent) return;
        let cancelled = false;
        api<{ data: Booking[] }>("/bookings")
            .then((d) => { if (!cancelled) setBookings(d.data); })
            .catch(() => { if (!cancelled) setBookings([]); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [isAuthenticated, isStudent]);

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

    const stats = [
        { label: 'Total Bookings', value: bookings.length, color: 'text-indigo-600', icon: '📝' },
        { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: 'text-amber-600', icon: '⏳' },
        { label: 'Approved', value: bookings.filter(b => b.status === 'approved').length, color: 'text-emerald-600', icon: '✅' },
    ];

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-10">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Student Dashboard</h1>
                    <p className="text-slate-600 mt-2">
                        Welcome back, {user?.name}! Manage your bookings and saved homes.
                    </p>
                </div>
                <div className="flex gap-3 w-full lg:w-auto justify-end">
                    <Link href="/favorites" className="bg-indigo-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm inline-flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                        Saved Homes
                    </Link>
                    <button onClick={() => { logout(); router.push("/login"); }} className="bg-white text-slate-700 px-5 py-2.5 rounded-lg text-sm font-medium border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm">
                        Sign out
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
                {stats.map((s) => (
                    <div key={s.label} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-slate-500 uppercase tracking-wider">{s.label}</p>
                                <p className="text-3xl font-bold text-slate-900 mt-1">{s.value}</p>
                            </div>
                            <div className={`w-10 h-10 rounded-lg ${s.color.replace('text-', 'bg-')}50 flex items-center justify-center`}>
                                <span className={s.color}>{s.icon}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Booking list */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">My Booking Requests</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {bookings.length === 0 ? (
                        <div className="p-10 text-center">
                            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                <span className="text-4xl">📝</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 mb-2">No bookings yet</h3>
                            <p className="text-slate-600 mb-6">
                                You haven't made any booking requests yet. Find a place you like and request a booking.
                            </p>
                            <Link href="/" className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors inline-block">
                                Browse Listings
                            </Link>
                        </div>
                    ) : (
                        bookings.map((b) => {
                            const cfg = STATUS_CONFIG[b.status] ?? STATUS_CONFIG.pending;
                            return (
                                <div key={b.id} className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        {b.listing?.images?.[0] && (
                                            <img
                                                src={`http://127.0.0.1:8000/storage/${b.listing.images[0].image_path}`}
                                                alt={b.listing.title}
                                                className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                                            />
                                        )}
                                        <div>
                                            <h3 className="font-bold text-slate-900">{b.listing?.title}</h3>
                                            <p className="text-sm text-slate-600">{b.listing?.city}, {b.listing?.province}</p>
                                            {b.move_in_date && (
                                                <p className="text-sm text-slate-500 mt-1">
                                                    Move-in: {new Date(b.move_in_date).toLocaleDateString()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="text-right lg:text-left">
                                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-md text-xs font-semibold ${cfg.bg} ${cfg.color} border`}>
                                            {cfg.label}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link href="/" className="group">
                    <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200 hover:border-indigo-200 transition-colors text-center">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mx-auto mb-4 group-hover:bg-indigo-100 transition-colors">
                            <span className="text-2xl">🏠</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Browse More Listings</h3>
                        <p className="text-sm text-slate-500 mt-2">Find a new boarding house or dorm near campus.</p>
                    </div>
                </Link>
                <Link href="/favorites" className="group">
                    <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200 hover:border-indigo-200 transition-colors text-center">
                        <div className="w-12 h-12 rounded-xl bg-indigo-50 flex items-center justify-center mx-auto mb-4 group-hover:bg-indigo-100 transition-colors">
                            <span className="text-2xl">❤️</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Saved Homes</h3>
                        <p className="text-sm text-slate-500 mt-2">View the properties you've favorited.</p>
                    </div>
                </Link>
            </div>
        </div>
    );
}
