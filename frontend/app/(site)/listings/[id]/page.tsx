'use client'

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

const ListingLoading = () => (
    <section className="py-20 max-w-5xl mx-auto px-4 text-center">
        <div className="max-w-2xl mx-auto">
            <div className="h-64 bg-slate-200 rounded-xl mb-6 animate-pulse" />
            <div className="flex justify-center space-x-2 mt-8">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
                ))}
            </div>
        </div>
    </section>
);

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
    contact_phone?: string | null;
    contact_email?: string | null;
    is_available: boolean;
    images: Array<{ id: number; image_path: string; is_primary: boolean }>;
    rooms: Array<{ id: number; room_type: string; capacity: number; available_slots: number; monthly_rate: number | string; status: string; description?: string | null }>;
    reviews: Array<{ id: number; rating: number; comment?: string | null; user: { name: string; }; created_at: string }>;
    landlord: { name: string; };
};

const ListingContent = () => {
    const params = useParams() as { id: string };
    const router = useRouter();
    const { user, isAuthenticated, isStudent } = useAuth();

    const [listing, setListing] = useState<Listing | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isFavorited, setIsFavorited] = useState(false);

    useEffect(() => {
        let cancelled = false;
        if (!params.id) return;
        api(`/listings/${params.id}`)
            .then((data) => { if (!cancelled) setListing(data); })
            .catch((err) => { if (!cancelled) setError(err.message || "Failed to load listing."); })
        return () => { cancelled = true; };
    }, [params.id]);

    const toggleFavorite = async () => {
        if (!isAuthenticated) { router.push("/login"); return; }
        try {
            if (isFavorited) {
                await api(`/favorites/${listing?.id}`, { method: "DELETE" });
            } else {
                await api("/favorites", { method: "POST", body: JSON.stringify({ listing_id: listing!.id }) });
            }
            setIsFavorited(!isFavorited);
        } catch { alert("Could not update favorite."); }
    };

    if (error || !listing) {
        return (
            <section className="py-20 max-w-4xl mx-auto px-4 text-center">
                <div className="max-w-md mx-auto">
                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Listing not found</h1>
                    {error && <p className="text-red-600 mb-6">{error}</p>}
                    <Link href="/" className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors inline-block">
                        Back to browse
                    </Link>
                </div>
            </section>
        );
    }

    const primaryImage = listing.images.find((img) => img.is_primary) ?? listing.images[0];
    const avgRating =
        listing.reviews.length > 0
            ? (listing.reviews.reduce((sum, r) => sum + r.rating, 0) / listing.reviews.length).toFixed(1)
            : null;
    const totalSlots = listing.rooms.reduce((sum, r) => sum + r.available_slots, 0);

    return (
        <section className="py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="mb-6 text-sm text-slate-500">
                <Link href="/" className="text-indigo-600 hover:underline">Browse</Link>
                <span className="mx-2 text-slate-400">&gt;</span>
                <span className="text-slate-900 font-medium">{listing.title}</span>
            </nav>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* Gallery */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="relative h-80 rounded-2xl border border-slate-200 overflow-hidden bg-slate-100 shadow-sm">
                        {primaryImage ? (
                            <img src={`http://127.0.0.1:8000/storage/${primaryImage.image_path}`} alt={listing.title} className="h-full w-full object-cover" />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                <span className="text-6xl">🏠</span>
                            </div>
                        )}
                        <button className="absolute top-4 left-4 bg-white/90 backdrop-blur p-2 rounded-lg shadow-sm hover:bg-white transition-colors">
                            <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </button>
                    </div>
                    {listing.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-3">
                            {listing.images.slice(0, 8).map((img) => (
                                <img
                                    key={img.id}
                                    src={`http://127.0.0.1:8000/storage/${img.image_path}`}
                                    alt=""
                                    className="h-24 w-full rounded-xl border border-slate-200 object-cover cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-colors"
                                />
                            ))}
                        </div>
                    )}
                </div>

                {/* Details */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="space-y-3">
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900">{listing.title}</h1>
                        <p className="text-slate-600 flex items-center gap-2">
                            <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            {listing.address}, {listing.city}, {listing.province}
                        </p>
                        <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${
                                listing.is_available ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
                            }`}>
                                {listing.is_available ? 'Available' : 'Not available'}
                            </span>
                            {avgRating && (
                                <span className="ml-2 flex items-center gap-1">
                                    <span className="text-yellow-500">★</span>
                                    <span className="text-sm font-semibold text-slate-900">{avgRating}</span>
                                    <span className="text-xs text-slate-500">({listing.reviews.length} reviews)</span>
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 shadow-sm">
                        <p className="text-3xl font-bold text-indigo-600 mb-1">₱{Number(listing.price_per_month).toLocaleString()}</p>
                        <p className="text-sm text-slate-500">per month</p>
                        <div className="mt-5 space-y-3 text-sm">
                            <div className="flex items-start gap-3">
                                <div className="w-6 text-slate-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                </div>
                                <p className="text-slate-600"><span className="font-semibold text-slate-900">Type:</span> {listing.property_type.replace(/_/g, ' ')}</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-6 text-slate-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 3a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1z" />
                                    </svg>
                                </div>
                                <p className="text-slate-600"><span className="font-semibold text-slate-900">Landlord:</span> {listing.landlord?.name}</p>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="w-6 text-slate-400">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 011 1.168c0 .732.266 1.406.707 2.057L11.238 8H20.5c1.023 0 1.896.719 2.156 1.646a2 2 0 01.282 1.282C23.384 13.547 23 14.372 23 15.286v3.714c0 .914-.384 1.739-1.058 2.348a2 2 0 01-1.432.715H20.5c-1.023 0-1.896-.719-2.156-1.646a2 2 0 01-.282-1.282L17.238 17H4c-1.023 0-1.896-.719-2.156-1.646A2 2 0 01.558 17.765a2 2 0 01-.282-1.281C.384 17.021 0 16.196 0 15.286V5a2 2 0 012-2z" />
                                    </svg>
                                </div>
                                <p className="text-slate-600"><span className="font-semibold text-slate-900">Contact:</span> {listing.contact_phone || listing.contact_email || '—'}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            Amenities
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {listing.amenities.map((a) => (
                                <span key={a} className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-medium border border-indigo-100">
                                    {a.replace(/_/g, ' ')}
                                </span>
                            ))}
                        </div>
                    </div>

                    {isAuthenticated && isStudent && listing.is_available && (
                        <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-100 shadow-sm">
                            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-3">Reserve a room</h3>
                            <p className="text-sm text-indigo-700 mb-4">
                                {listing.rooms.length > 0 ? listing.rooms.length + ' room type(s) available' : 'Contact landlord for room availability'}
                            </p>
                            <button
                                onClick={() => router.push(`/bookings/create?listing_id=${listing.id}`)}
                                className="w-full bg-indigo-600 text-white py-3 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-lg flex justify-center items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                </svg>
                                Request Booking
                            </button>
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                        <button
                            onClick={toggleFavorite}
                            className={[
                                'flex items-center gap-2 text-sm font-medium transition-colors',
                                isFavorited ? 'text-red-600' : 'text-slate-600 hover:text-red-600',
                            ].join(' ')}
                        >
                            <svg className="w-4 h-4" fill={isFavorited ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                            {isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Description */}
            <div className="mt-12 lg:col-span-12">
                <h2 className="text-lg font-bold text-slate-900 mb-4">About this property</h2>
                <p className="text-slate-600 leading-relaxed">{listing.description}</p>
            </div>

            {/* Rooms */}
            {listing.rooms.length && (
                <div className="mt-12 lg:col-span-12">
                    <h2 className="text-lg font-bold text-slate-900 mb-6">Available rooms</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {listing.rooms.map((room) => (
                            <div key={room.id} className="border border-slate-200 rounded-2xl p-5 bg-white hover:shadow-md transition-shadow">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="font-bold text-slate-900">{room.room_type.replace(/_/g, ' ')} Room</h4>
                                    <span className={`text-xs font-semibold ${
                                        room.available_slots > 0 ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 bg-slate-50'
                                    } px-2 py-1 rounded border`}>
                                        {room.available_slots} left
                                    </span>
                                </div>
                                <p className="text-sm text-slate-600 mb-3">{room.capacity} capacity</p>
                                {room.monthly_rate && (
                                    <p className="mb-4 text-sm font-semibold text-indigo-600">₱{Number(room.monthly_rate).toLocaleString()}/mo</p>
                                )}
                                <p className="text-xs text-slate-400 italic">{room.status}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Reviews */}
            {listing.reviews.length && (
                <div className="mt-12 lg:col-span-12 border-t border-slate-200 pt-8">
                    <h2 className="text-lg font-bold text-slate-900 mb-6">Reviews</h2>
                    <div className="space-y-5">
                        {listing.reviews.map((review) => (
                            <div key={review.id} className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                                <div className="flex justify-between mb-3">
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-slate-900 text-sm">{review.user.name}</span>
                                        <span className="text-xs text-slate-500">{new Date(review.created_at).toLocaleDateString()}</span>
                                    </div>
                                    <span className="text-yellow-500 font-bold text-sm">{'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                                </div>
                                <p className="text-sm text-slate-600">{review.comment || ''}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </section>
    );
};

export default function ListingDetailPage() {
    const { isAuthenticated } = useAuth();

    return (
        <div className="min-h-[calc(100vh-160px)]">
            <Suspense fallback={<ListingLoading />}>
                <ListingContent />
            </Suspense>
        </div>
    );
}
