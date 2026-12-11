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
    is_available: boolean;
    status: string;
};

type ListingsResponse = {
    data: Listing[];
    total: number;
    current_page: number;
    last_page: number;
};

type FilterState = {
    city: string;
    property_type: string;
    min_price: string;
    max_price: string;
};

const PROPERTY_TYPES = [
    { value: '', label: 'All types' },
    { value: 'dorm', label: 'Dormitory' },
    { value: 'boarding_house', label: 'Boarding House' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'studio', label: 'Studio Unit' },
];

export default function Homepage() {
    const [listings, setListings] = useState<Listing[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filters, setFilters] = useState<FilterState>({
        city: '',
        property_type: '',
        min_price: '',
        max_price: '',
    });

    useEffect(() => {
        let cancelled = false;
        const params = new URLSearchParams();
        if (filters.city) params.set('city', filters.city);
        if (filters.property_type) params.set('property_type', filters.property_type);
        if (filters.min_price) params.set('min_price', filters.min_price);
        if (filters.max_price) params.set('max_price', filters.max_price);
        params.set('per_page', '100');

        api<ListingsResponse>("/listings?" + params.toString())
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
    }, [filters.city, filters.property_type, filters.min_price, filters.max_price]);

    const PROPERTY_LABELS: Record<string, string> = {
        dorm: 'Dormitory',
        boarding_house: 'Boarding House',
        apartment: 'Apartment',
        studio: 'Studio Unit',
    };

    if (loading) {
        return (
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-xl mx-auto">
                    <h1 className="text-3xl font-bold text-slate-900 mb-6">Find Your Student Home</h1>
                    <div className="flex justify-center space-x-2">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 className="text-3xl font-bold text-slate-900 mb-6">Find Your Student Home</h1>
                <p className="text-red-600 mb-6">{error}</p>
                <button onClick={() => window.location.reload()} className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition-colors">
                    Try again
                </button>
            </section>
        );
    }

    const filteredCount = listings.length;

    return (
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Hero */}
            <div className="bg-indigo-600 rounded-2xl p-8 md:p-12 text-white mb-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 -mr-10 -mt-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
                <div className="relative z-10 max-w-2xl">
                    <h1 className="text-3xl md:text-4xl font-bold mb-4">Find Your Student Home</h1>
                    <p className="text-indigo-100 text-lg mb-8">
                        Browse {filteredCount} boarding houses and dormitories near campus.
                        Save your favorites and request a booking in one click.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <input
                            type="text"
                            placeholder="City or province"
                            className="px-4 py-3 rounded-lg text-slate-900 focus:ring-2 focus:ring-indigo-400 focus:outline-none w-full sm:w-auto flex-1"
                        />
                        <Link
                            href="/register"
                            className="bg-white text-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-50 transition-colors shadow-lg flex justify-center"
                        >
                            List your property
                        </Link>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-8 flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 sm:w-auto">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">City</label>
                    <input
                        type="text"
                        value={filters.city}
                        onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                        placeholder="e.g. Laguna"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder-text-slate-400"
                    />
                </div>
                <div className="flex-1 sm:w-auto">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Property type</label>
                    <select
                        value={filters.property_type}
                        onChange={(e) => setFilters({ ...filters, property_type: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm text-slate-900 bg-white"
                    >
                        {PROPERTY_TYPES.map((t) => (
                            <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                    </select>
                </div>
                <div className="flex-1 sm:w-auto">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Max price (₱)</label>
                    <input
                        type="number"
                        value={filters.max_price}
                        onChange={(e) => setFilters({ ...filters, max_price: e.target.value })}
                        placeholder="e.g. 8000"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder-text-slate-400"
                    />
                </div>
                <button
                    onClick={() => setFilters({ city: '', property_type: '', min_price: '', max_price: '' })}
                    className="bg-slate-100 text-slate-700 px-4 py-2.5 rounded-lg font-medium hover:bg-slate-200 transition-colors flex items-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear filters
                </button>
            </div>

            {/* Results */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                    Available listings <span className="text-indigo-600 font-normal">({filteredCount})</span>
                </h2>
                <p className="text-sm text-slate-500">
                    Filter by city, property type, or max monthly price.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.length === 0 ? (
                    <p className="col-span-full text-center text-slate-500 py-16">
                        No listings match your filters.
                        <br />
                        <Link href="/" className="text-indigo-600 font-medium hover:underline mt-2 inline-block">Reset filters</Link>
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
