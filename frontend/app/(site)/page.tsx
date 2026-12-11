'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import ListingCard from "@/app/components/ListingCard";
import { api } from "@/lib/api";

type Listing = {
    id: number;
    title: string;
    description: string;
    address: string;
    city: string;
    province: string;
    property_type: string;
    price_per_month: number | string;
    amenities: string[];
    images: Array<{ id: number; image_path: string; is_primary: boolean }>;
    landlord: { name: string; };
    rooms: Array<{ available_slots: number; status: string; }>;
};

type ListingsResponse = {
    data: Listing[];
    total: number;
    current_page: number;
    last_page: number;
};

export default function Homepage() {
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;
        api<ListingsResponse>("/listings?per_page=100")
            .then((data) => {
                if (!cancelled) setListings(data.data);
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(err.message || "Failed to load listings.");
                    setListings([]);
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => { cancelled = true; };
    }, []);

    if (loading) {
        return (
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-slate-900 mb-6">Find Your Student Home</h1>
                <div className="flex justify-center space-x-2">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
                    ))}
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 className="text-3xl font-bold text-slate-900 mb-6">Find Your Student Home</h1>
                <p className="text-red-600 mb-6">{error}</p>
                <button onClick={() => window.location.reload()} className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700">
                    Try again
                </button>
            </section>
        );
    }

    return (
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Find Your Student Home</h1>
                    <p className="text-slate-600 mt-1">
                        Browse {listings.length} boarding houses and dormitories near campus.
                    </p>
                </div>
                <Link href="/register" className="bg-indigo-600 text-white px-5 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors">
                    List your property
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.length === 0 ? (
                    <p className="col-span-full text-center text-slate-500 py-10">
                        No listings available right now. Check back soon!
                    </p>
                ) : (
                    listings.map((listing) => (
                        <ListingCard key={listing.id} listing={listing} />
                    ))
                )}
            </div>
        </section>
    );
}
