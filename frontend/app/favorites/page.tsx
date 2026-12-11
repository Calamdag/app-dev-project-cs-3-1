'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

type FavoriteListing = {
    id: number;
    title: string;
    price_per_month: number | string;
    city: string;
    province: string;
    property_type: string;
    images: Array<{ image_path: string; is_primary: boolean }>;
};

export default function FavoritesPage() {
    const { user, isAuthenticated, logout } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated) router.push("/login");
    }, [isAuthenticated, router]);

    if (!isAuthenticated) return null;

    const [favorites, setFavorites] = useState<FavoriteListing[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        api<{ data: Array<{ listing: FavoriteListing }> }>("/favorites")
            .then((d) => { if (!cancelled) setFavorites(d.data.map((f) => f.listing)); })
            .catch(() => { if (!cancelled) setFavorites([]); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, []);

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
                    <h1 className="text-3xl font-bold text-slate-900">Saved Homes</h1>
                    <p className="text-slate-600 mt-1">
                        Properties saved by {user?.name}.
                    </p>
                </div>
                <button onClick={() => { logout(); router.push("/login"); }} className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700">
                    Sign out
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favorites.length === 0 ? (
                    <p className="col-span-full text-center text-slate-500 py-16">
                        No saved homes yet. Start browsing and favorite listings you like!
                    </p>
                ) : (
                    favorites.map((listing) => (
                        <article key={listing.id} className="flex flex-col overflow-hidden rounded-xl border border-slate-200 shadow-sm">
                            <div className="relative h-48 bg-slate-100 overflow-hidden">
                                {listing.images?.[0] ? (
                                    <img src={`http://127.0.0.1:8000/storage/${listing.images[0].image_path}`} alt={listing.title} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full flex items-center justify-center text-slate-400">
                                        <span className="text-3xl">🏠</span>
                                    </div>
                                )}
                            </div>
                            <div className="p-4 flex-1 flex flex-col">
                                <Link href={`/listings/${listing.id}`} className="text-lg font-bold text-slate-900 hover:text-indigo-600 line-clamp-1 mb-1">
                                    {listing.title}
                                </Link>
                                <p className="text-sm text-slate-500 line-clamp-1">{listing.city}, {listing.province}</p>
                                <p className="mt-2 text-sm font-semibold text-indigo-600">₱{Number(listing.price_per_month).toLocaleString()}/mo</p>
                            </div>
                        </article>
                    ))
                )}
            </div>
        </div>
    );
}
