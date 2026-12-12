'use client'

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

type Claim = {
    id: number;
    status: string;
    message?: string | null;
    created_at: string;
    item: {
        id: number;
        title: string;
        type: string;
        images: Array<{ image_path: string }>;
    };
};

export default function ClaimsPage() {
    const { isAuthenticated } = useAuth();
    const [claims, setClaims] = useState<Claim[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) return;
        let cancelled = false;
        api<{ data: Claim[] }>("/claims/mine")
            .then((data) => { if (!cancelled) setClaims(data.data); })
            .catch(() => { if (!cancelled) setClaims([]); })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, [isAuthenticated]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto py-12 px-4 text-center">
                <div className="flex justify-center space-x-3">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-8 w-8 rounded-full bg-yellow-500/20 animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }
    if (!isAuthenticated) return null;

    return (
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-center gap-2">
                <Link href="/" className="text-gray-600 hover:text-yellow-600 text-sm">&#8592; Browse</Link>
                <span className="text-gray-400 text-sm">&gt;</span>
                <h1 className="text-2xl font-bold text-gray-900">My Claims</h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {claims.length === 0 ? (
                    <p className="col-span-full text-center text-gray-600 py-16">
                        <span className="text-4xl mb-4 block">&#x1F4E6;</span>
                        No claims yet. Find an item you lost and submit a claim.
                    </p>
                ) : (
                    claims.map((claim) => (
                        <div key={claim.id} className="flex flex-col overflow-hidden rounded-2xl border border-silver bg-white shadow-sm">
                            <div className="h-48 bg-silver overflow-hidden">
                                {claim.item.images?.[0] ? (
                                    <img src={`http://127.0.0.1:8000/storage/${claim.item.images[0].image_path}`} alt={claim.item.title} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full flex items-center justify-center text-gray-400">
                                        <span className="text-4xl">&#x1F4E6;</span>
                                    </div>
                                )}
                            </div>
                            <div className="p-4 flex-1 flex flex-col">
                                <Link href={`/items/${claim.item.id}`} className="text-lg font-bold text-gray-900 hover:text-yellow-600 line-clamp-1 mb-1">
                                    {claim.item.title}
                                </Link>
                                <p className="text-sm text-gray-500 line-clamp-1">{claim.item.type === 'lost' ? 'Lost' : 'Found'} item</p>
                                <div className="mt-auto pt-4 border-t border-silver flex items-center justify-between">
                                    <span className={`text-xs font-semibold px-2 py-1 rounded ${claim.status === 'approved' ? 'text-green-600 bg-green-50' : claim.status === 'rejected' ? 'text-red-600 bg-red-50' : 'text-amber-600 bg-amber-50'}`}>
                                        {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                                    </span>
                                    <span className="text-xs text-gray-500">
                                        {new Date(claim.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
