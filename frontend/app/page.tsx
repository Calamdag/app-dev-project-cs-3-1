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

    const TYPE_LABELS: Record<string, string> = {
        lost: 'Lost',
        found: 'Found',
    };

    if (loading) {
        return (
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <div className="flex justify-center space-x-2">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-8 w-8 rounded-full bg-indigo-200 animate-pulse" />
                    ))}
                </div>
            </section>
        );
    }

    if (error) {
        return (
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 className="text-3xl font-bold text-slate-900 mb-6">Campus Lost & Found</h1>
                <p className="text-red-600 mb-6">{error}</p>
                <button onClick={() => window.location.reload()} className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700">
                    Try again
                </button>
            </section>
        );
    }

    return (
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Campus Lost & Found</h1>
                    <p className="text-slate-600 mt-1">
                        Report and claim lost and found items around campus.
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm mb-8 flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 sm:w-auto">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Type</label>
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm text-slate-900 bg-white"
                    >
                        <option value="">All types</option>
                        <option value="lost">Lost</option>
                        <option value="found">Found</option>
                    </select>
                </div>
                <div className="flex-1 sm:w-auto">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Category</label>
                    <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm text-slate-900 bg-white"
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
            </div>

            {/* Results */}
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                    Available Items <span className="text-indigo-600 font-normal">({items.length})</span>
                </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {items.length === 0 ? (
                    <p className="col-span-full text-center text-slate-500 py-16">
                        No items match your filters.
                        <br />
                        <button onClick={() => { setFilterType(''); setFilterCategory(''); }} className="text-indigo-600 font-medium hover:underline mt-2 inline-block">Reset filters</button>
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
