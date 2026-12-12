'use client'

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

type Item = {
    id: number;
    title: string;
    description: string;
    type: string;
    category: string;
    location: string;
    contact_email: string;
    contact_phone?: string | null;
    status: string;
    images: Array<{ id: number; image_path: string }>;
    user: { id: number; name: string; };
    claims: Array<{ id: number; status: string; message?: string | null; user: { name: string; }; }>;
    created_at: string;
};

const ItemLoading = () => (
    <section className="py-20 max-w-5xl mx-auto px-4 text-center">
        <div className="max-w-2xl mx-auto">
            <div className="h-64 bg-silver rounded-xl mb-6 animate-pulse" />
            <div className="flex justify-center space-x-3 mt-8">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-8 w-8 rounded-full bg-yellow-500/20 animate-pulse" />
                ))}
            </div>
        </div>
    </section>
);

const ItemContent = () => {
    const params = useParams() as { id: string };
    const router = useRouter();
    const { user, isAuthenticated, isStudent, isAdmin } = useAuth();

    const [item, setItem] = useState<Item | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [myClaim, setMyClaim] = useState<any>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        let cancelled = false;
        if (!params.id) return;
        api(`/items/${params.id}`)
            .then((data) => { if (!cancelled) setItem(data); })
            .catch((err) => { if (!cancelled) setError(err.message || "Failed to load item."); })
        return () => { cancelled = true; };
    }, [params.id]);

    useEffect(() => {
        let cancelled = false;
        if (!isAuthenticated || !item || !user) return;
        api(`/items/${item.id}/claims`)
            .then((data) => {
                if (!cancelled) {
                    const myClaim = data.find((c: any) => c.user_id === user!.id);
                    setMyClaim(myClaim);
                }
            })
            .catch(() => {});
        return () => { cancelled = true; };
    }, [isAuthenticated, item, user]);

    const submitClaim = async () => {
        if (!isAuthenticated) { router.push("/login"); return; }
        setSubmitting(true);
        try {
            await api("/claims", {
                method: "POST",
                body: JSON.stringify({
                    item_id: item!.id,
                    message: "I believe this is my item. Please contact me to arrange return.",
                }),
            });
            setSubmitting(false);
            const data = await api(`/items/${item!.id}`);
            setItem(data);
            const claims = await api(`/items/${item!.id}/claims`);
            const myClaim = claims.find((c: any) => c.user_id === user!.id);
            setMyClaim(myClaim);
        } catch (err: any) {
            setSubmitting(false);
            alert(err.message || "Failed to submit claim.");
        }
    };

    const respondToClaim = async (claim: any, status: 'approved' | 'rejected') => {
        setSubmitting(true);
        try {
            await api(`/claims/${claim.id}/respond`, {
                method: "PUT",
                body: JSON.stringify({ status }),
            });
            const data = await api(`/items/${item!.id}`);
            setItem(data);
        } catch (err: any) {
            setSubmitting(false);
            alert(err.message || "Failed to respond to claim.");
        }
    };

    if (error || !item) {
        return (
            <section className="py-20 max-w-4xl mx-auto px-4 text-center">
                <div className="max-w-md mx-auto">
                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Item not found</h1>
                    {error && <p className="text-red-600 mb-6">{error}</p>}
                    <Link href="/" className="bg-yellow-500 text-gray-900 px-6 py-2.5 rounded-lg hover:bg-yellow-400 transition-colors inline-block">
                        Back to browse
                    </Link>
                </div>
            </section>
        );
    }

    const TYPE_CONFIG: Record<string, { color: string; icon: string }> = {
        lost: { color: 'text-red-600', icon: '&#x1F50D;' },
        found: { color: 'text-emerald-600', icon: '&#x1F4E6;' },
    };
    const config = TYPE_CONFIG[item.type] ?? TYPE_CONFIG.found;
    const firstImage = item.images[0];
    const isOwner = item.user.id === user!.id;
    const canClaim = isAuthenticated && isStudent && !isOwner && item.status === 'open' && !myClaim;

    return (
        <section className="py-8 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="mb-6 text-sm text-gray-500">
                <Link href="/" className="text-gray-600 hover:text-yellow-600">Browse</Link>
                <span className="mx-2 text-gray-400">&gt;</span>
                <span className="text-gray-900 font-medium">{item.title}</span>
            </nav>

            <div className="grid lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-6">
                    <div className="relative h-80 rounded-2xl border border-silver overflow-hidden bg-silver shadow-sm">
                        {firstImage ? (
                            <img src={`http://127.0.0.1:8000/storage/${firstImage.image_path}`} alt={item.title} className="h-full w-full object-cover" />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                <span className="text-6xl">{config.icon}</span>
                            </div>
                        )}
                    </div>
                    {item.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-3">
                            {item.images.slice(0, 8).map((img) => (
                                <img
                                    key={img.id}
                                    src={`http://127.0.0.1:8000/storage/${img.image_path}`}
                                    alt=""
                                    className="h-24 w-full rounded-xl border border-silver object-cover cursor-pointer hover:ring-2 hover:ring-yellow-500 transition-colors"
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="lg:col-span-5 space-y-6">
                    <div className="space-y-3">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{item.title}</h1>
                        <div className="flex items-center gap-2 mb-3">
                            <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${item.type === 'lost' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-emerald-50 text-emerald-600 border-emerald-200'}`}>
                                {item.type === 'lost' ? 'Lost' : 'Found'}
                            </span>
                            {item.status === 'resolved' && (
                                <span className="px-2.5 py-1 rounded-md text-xs font-semibold border bg-green-100 text-green-600 border-green-200">
                                    Resolved
                                </span>
                            )}
                        </div>
                        <p className="text-slate-600 leading-relaxed">{item.description}</p>
                        <div className="mt-5 space-y-2 text-sm">
                            <div className="flex items-start gap-3">
                                <span className="w-6 text-gray-400">&#128205;</span>
                                <p className="text-gray-600">{item.location}</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <span className="w-6 text-gray-400">&#128203;</span>
                                <p className="text-gray-600">{item.category.replace(/_/g, ' ')}</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <span className="w-6 text-gray-400">&#9993;</span>
                                <p className="text-gray-600">{item.contact_email}</p>
                            </div>
                            {item.contact_phone && (
                                <div className="flex items-start gap-3">
                                    <span className="w-6 text-gray-400">&#128222;</span>
                                    <p className="text-gray-600">{item.contact_phone}</p>
                                </div>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 mt-4 italic">
                            Reported by {item.user.name} on {new Date(item.created_at).toLocaleDateString()}
                        </p>
                    </div>

                    {isAuthenticated && isStudent && item.status === 'open' && !myClaim && (
                        <div className="bg-yellow-50 rounded-2xl p-5 border border-yellow-200 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Claim this item</h3>
                            <p className="text-sm text-gray-700 mb-3">
                                If this belongs to you, submit a claim and the owner will contact you.
                            </p>
                            <button
                                onClick={submitClaim}
                                disabled={submitting}
                                className="w-full bg-yellow-500 text-gray-900 py-3 rounded-xl text-sm font-semibold hover:bg-yellow-400 transition-colors shadow-sm disabled:opacity-70"
                            >
                                {submitting ? "Submitting..." : "Submit Claim"}
                            </button>
                        </div>
                    )}

                    {myClaim && (
                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Your Claim</h3>
                            <p className="text-sm text-gray-600 mb-3">
                                Status: <span className={`font-medium ${myClaim.status === 'approved' ? 'text-green-600' : myClaim.status === 'rejected' ? 'text-red-600' : 'text-amber-600'}`}>
                                    {myClaim.status.charAt(0).toUpperCase() + myClaim.status.slice(1)}
                                </span>
                            </p>
                            {myClaim.message && <p className="text-sm text-gray-600 italic">"{myClaim.message}"</p>}
                        </div>
                    )}

                    {isOwner && item.claims.length > 0 && (
                        <div className="bg-gray-50 rounded-2xl p-5 border border-gray-200 shadow-sm">
                            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">Claims on your item</h3>
                            <div className="space-y-3">
                                {item.claims.map((claim) => (
                                    <div key={claim.id} className="p-4 bg-white rounded-xl border border-gray-200">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="font-semibold text-gray-900 text-sm">{claim.user.name}</span>
                                            <span className={`text-xs font-semibold px-2 py-1 rounded ${claim.status === 'approved' ? 'text-green-600 bg-green-50' : claim.status === 'rejected' ? 'text-red-600 bg-red-50' : 'text-amber-600 bg-amber-50'}`}>
                                                {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-600">{claim.message || ''}</p>
                                        {claim.status === 'pending' && (
                                            <div className="flex gap-2 mt-3">
                                                <button
                                                    onClick={() => respondToClaim(claim, 'approved')}
                                                    disabled={submitting}
                                                    className="flex-1 bg-green-600 text-white py-2 rounded text-xs font-semibold hover:bg-green-700 transition-colors disabled:opacity-70"
                                                    >Approve
                                                </button>
                                                <button
                                                    onClick={() => respondToClaim(claim, 'rejected')}
                                                    disabled={submitting}
                                                    className="flex-1 bg-red-600 text-white py-2 rounded text-xs font-semibold hover:bg-red-700 transition-colors disabled:opacity-70"
                                                    >Reject
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
};

export default function ItemDetailPage() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="min-h-[calc(100vh-160px)]">
            <Suspense fallback={<ItemLoading />}>
                <ItemContent />
            </Suspense>
        </div>
    );
}
