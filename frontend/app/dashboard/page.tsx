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

export default function DashboardPage() {
    const { user, isAuthenticated, isStudent, isLandlord, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated) router.push("/login");
        else if (isLandlord) router.push("/landlord");
    }, [isAuthenticated, isLandlord, router]);

    if (!isAuthenticated) return null;

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isStudent) return;
        let cancelled = false;
        api<{ data: Booking[] }>("/bookings")
            .then((d) => { if (!cancelled) setBookings(d.data); })
            .catch(() => { if (!cancelled) setBookings([]); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [isStudent]);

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
                    <h1 className="text-3xl font-bold text-slate-900">Student Dashboard</h1>
                    <p className="text-slate-600 mt-1">
                        Welcome back, {user?.name}! Manage your bookings and saved homes.
                    </p>
                </div>
                <div className="flex gap-2">
                    <Link href="/favorites" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700">
                        My Favorites
                    </Link>
                    <button onClick={() => { logout(); router.push("/login"); }} className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700">
                        Sign out
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 uppercase tracking-wider font-semibold">My Bookings</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{bookings.length}</p>
                </div>
                <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
                    <p className="text-sm text-slate-500 uppercase tracking-wider font-semibold">Account Role</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1 capitalize">{user?.role}</p>
                </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-slate-100">
                    <h2 className="text-lg font-bold text-slate-900">My Booking Requests</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {bookings.length === 0 ? (
                        <div className="p-8 text-center text-slate-500">
                            You haven't made any booking requests yet.
                            <br />
                            <Link href="/" className="text-indigo-600 font-medium hover:underline mt-2 inline-block">Browse listings</Link>
                        </div>
                    ) : (
                        bookings.map((b) => (
                            <div key={b.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                <div>
                                    <h3 className="font-bold text-slate-900">{b.listing?.title}</h3>
                                    <p className="text-sm text-slate-600">{b.listing?.city}, {b.listing?.province}</p>
                                    {b.move_in_date && (
                                        <p className="text-sm text-slate-500">Move-in: {b.move_in_date}</p>
                                    )}
                                </div>
                                <div className="text-right lg:text-left">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                                        b.status === 'pending' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                        b.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                        b.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-100' :
                                        'bg-slate-100 text-slate-700 border-slate-200'
                                    } border`}>
                                        {b.status}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <Link href="/" className="group">
                    <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 hover:border-indigo-200 transition-colors">
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600">Browse More Listings</h3>
                        <p className="text-sm text-slate-500 mt-1">Find a new boarding house or dorm near campus.</p>
                    </div>
                </Link>
                <Link href="/favorites" className="group">
                    <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 hover:border-indigo-200 transition-colors">
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600">Saved Homes</h3>
                        <p className="text-sm text-slate-500 mt-1">View the properties you've favorited.</p>
                    </div>
                </Link>
            </div>
        </div>
    );
}
