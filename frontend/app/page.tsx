'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import ItemCard from "@/app/components/ItemCard";
import { api } from "@/lib/api";

type Item = {
    id: number;
    title: string;
    description: string;
    type: string;
    category: string;
    location: string;
    status: string;
    contact_email: string;
    contact_phone?: string | null;
    images: Array<{ id: number; image_path: string }>;
    user: { name: string; };
    created_at: string;
};

const CATEGORY_LABELS: Record<string, string> = {
    id_card: 'ID Card',
    wallet: 'Wallet',
    keys: 'Keys',
    phone: 'Phone',
    laptop: 'Laptop',
    bag: 'Bag',
    book: 'Book',
    other: 'Other',
};

const TYPE_CONFIG: Record<string, { color: string; bg: string; icon: string }> = {
    lost: { color: 'text-red-600', bg: 'bg-red-50', icon: '&#x1F50D;' },
    found: { color: 'text-emerald-600', bg: 'bg-emerald-50', icon: '&#x1F4E6;' },
};

export default function Homepage() {
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filterType, setFilterType] = useState<string>('');
    const [filterCategory, setFilterCategory] = useState<string>('');

    useEffect(() => {
        let cancelled = false;
        const params = new URLSearchParams();
        if (filterType) params.set('type', filterType);
        if (filterCategory) params.set('category', filterCategory);

        api<{ data: Item[]; }>("/items?" + params.toString())
            .then((data) => { if (!cancelled) setItems(data.data); })
            .catch((err) => { if (!cancelled) setError(err.message || "Failed to load items."); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [filterType, filterCategory]);

    if (loading) {
        return (
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <div className="flex justify-center space-x-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-8 w-8 rounded-full bg-yellow-500/20 animate-pulse" />
                    ))}
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-6">Campus Lost &amp; Found</h1>
                <p className="text-red-600 mb-6">{error}</p>
                <button onClick={() => window.location.reload()} className="bg-yellow-500 text-gray-900 px-6 py-2 rounded-md hover:bg-yellow-400 transition-colors">
                    Try again
                </button>
            </section>
        );
    }

    return (
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-12 flex flex-col sm:flex-row justify-between items-center sm:items-start gap-6">
                <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-yellow-500/20 text-yellow-600 text-sm font-semibold mb-4">
                        &#128206; Campus Lost &amp; Found
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
                        Report &amp; Find Lost Items
                    </h1>
                    <p className="text-slate-600 text-lg">
                        Found something? Report it. Lost something? Post it.
                        Help fellow students reunite with their belongings.
                    </p>
                </div>
                <div className="flex gap-2 sm:flex-col w-full sm:w-auto">
                    <Link href="/report-lost" className="flex-1 bg-gray-900 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-gray-700 transition-colors text-center sm:text-left">
                        &#128269; Report Lost
                    </Link>
                    <Link href="/report-found" className="flex-1 bg-yellow-500 text-gray-900 px-5 py-3 rounded-xl text-sm font-semibold hover:bg-yellow-400 transition-colors text-center sm:text-left">
                        &#128206; Report Found
                    </Link>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-silver p-4 rounded-xl border border-gray-900/20 shadow-sm mb-10 flex flex-col sm:flex-row gap-4 items-end sm:items-center">
                <div className="flex-1 sm:w-auto">
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Type</label>
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none text-sm text-gray-900 bg-white appearance-none cursor-pointer"
                    >
                        <option value="">All types</option>
                        <option value="lost">Lost</option>
                        <option value="found">Found</option>
                    </select>
                </div>
                <div className="flex-1 sm:w-auto">
                    <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">Category</label>
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none text-sm text-gray-900 bg-white appearance-none cursor-pointer"
                    >
                        <option value="">All categories</option>
                        <option value="id_card">ID Card</option>
                        <option value="wallet">Wallet</option>
                        <option value="keys">Keys</option>
                        <option value="phone">Phone</option>
                        <option value="laptop">Laptop</option>
                        <option value="bag">Bag</option>
                        <option value="book">Book</option>
                        <option value="other">Other</option>
                    </select>
                </div>
                <button
                    onClick={() => { setFilterType(''); setFilterCategory(''); }}
                    className="bg-gray-900 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-gray-700 transition-colors sm:mt-0 mt-4"
                >
                    Reset filters
                </button>
            </div>

            {/* Results */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                    Available Items <span className="text-yellow-600 font-normal">({items.length})</span>
                </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.length === 0 ? (
                    <p className="col-span-full text-center text-gray-600 py-16">
                        <span className="text-4xl mb-4 block">&#1F4E6;</span>
                        No items match your filters.
                        <br />
                        <button onClick={() => { setFilterType(''); setFilterCategory(''); }} className="text-yellow-600 font-medium hover:text-yellow-500 mt-2 inline-block">Reset filters</button>
                    </p>
                ) : (
                    items.map((item) => (
                        <ItemCard key={item.id} item={item} />
                    ))
                )}
            </div>
        </section>
    );
}
