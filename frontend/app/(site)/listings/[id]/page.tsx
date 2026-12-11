'use client'

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

const ListingLoading = () => (
    <section className="py-20 max-w-4xl mx-auto px-4 text-center">
        <div className="flex justify-center space-x-2">
            {[1, 2, 3].map((i) => (
                <div key={i} className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
            ))}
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
    const { user, isAuthenticated, isStudent, isLandlord } = useAuth();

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
                <h1 className="text-3xl font-bold text-slate-900 mb-6">Listing not found</h1>
                {error && <p className="text-red-600 mb-6">{error}</p>}
                <Link href="/" className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700">
                    Back to browse
                </Link>
            </section>
        );
    }

    const primaryImage = listing.images.find((img) => img.is_primary) ?? listing.images[0];
    const avgRating =
        listing.reviews.length > 0
            ? (listing.reviews.reduce((sum, r) => sum + r.rating, 0) / listing.reviews.length).toFixed(1)
            : null;
    const totalSlots = listing.rooms.reduce((sum, r) => sum + r.available_slots, 0);
    const hasAvailability = totalSlots > 0;

    return (
        <section className="py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="mb-6 text-sm text-slate-500">
                <Link href="/" className="text-indigo-600 hover:underline">Browse</Link>
                <span className="mx-2 text-slate-400">&gt;</span>
                <span className="text-slate-900">{listing.title}</span>
            </nav>

            <div className="grid lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-4">
                    <div className="relative h-64 rounded-xl border border-slate-200 overflow-hidden bg-slate-100">
                        {primaryImage ? (
                            <img src={`http://127.0.0.1:8000/storage/${primaryImage.image_path}`} alt={listing.title} className="h-full w-full object-cover" />
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400">
                                <span className="text-4xl">🏠</span>
                            </div>
                        )}
                    </div>
                    {listing.images.length > 1 && (
                        <div className="grid grid-cols-4 gap-2">
                            {listing.images.slice(0, 8).map((img) => (
                                <img
                                    key={img.id}
                                    src={`http://127.0.0.1:8000/storage/${img.image_path}`}
                                    alt=""
                                    className="h-20 w-full rounded-lg border border-slate-200 object-cover cursor-pointer hover:ring-2 hover:ring-indigo-500"
                                />
                            ))}
                        </div>
                    )}
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{listing.title}</h1>
                        <p className="text-slate-600 mt-1">{listing.address}, {listing.city}, {listing.province}</p>
                        <div className="mt-4 flex items-center gap-2">
                            <span className={`px-2.5 py-1 rounded text-xs font-semibold ${listing.is_available ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'} border`}>
                                {listing.is_available ? 'Available' : 'Not available'}
                            </span>
                            {avgRating && (
                                <span className="ml-2 text-sm font-semibold text-slate-900">
                                    {avgRating} ⭐ ({listing.reviews.length} reviews)
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="bg-slate-50 rounded-xl p-5 border border-slate-100">
                        <p className="text-2xl font-bold text-indigo-600 mb-2">₱{Number(listing.price_per_month).toLocaleString()}</p>
                        <p className="text-sm text-slate-500">per month</p>
                        <div className="mt-4 space-y-2 text-sm">
                            <p><span className="font-semibold text-slate-700">Type:</span> {listing.property_type.replace(/_/g, ' ')}</p>
                            <p><span className="font-semibold text-slate-700">Landlord:</span> {listing.landlord?.name}</p>
                            <p><span className="font-semibold text-slate-700">Contact:</span> {listing.contact_phone || listing.contact_email || '—'}</p>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl p-5 border border-slate-200">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Amenities</h3>
                        <div className="flex flex-wrap gap-2">
                            {listing.amenities.map((a) => (
                                <span key={a} className="px-3 py-1 rounded bg-slate-100 text-sm text-slate-600 border border-slate-200">{a.replace(/_/g, ' ')}</span>
                            ))}
                        </div>
                    </div>

                    {isAuthenticated && isStudent && listing.is_available && (
                        <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
                            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-3">Reserve a room</h3>
                            <p className="text-sm text-indigo-700 mb-3">
                                {listing.rooms.length > 0 ? listing.rooms.length + ' room type(s) available' : 'Contact landlord for room availability'}
                            </p>
                            <button
                                onClick={() => router.push(`/bookings/create?listing_id=${listing.id}`)}
                                className="w-full bg-indigo-600 text-white py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors"
                            >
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
                            <span>{isFavorited ? '❤️' : '🤍'}</span>
                            {isFavorited ? 'Remove from favorites' : 'Add to favorites'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-12">
                <h2 className="text-lg font-bold text-slate-900 mb-3">About this property</h2>
                <p className="text-slate-600 leading-relaxed">{listing.description}</p>
            </div>

            {listing.rooms.length && (
                <div className="mt-12">
                    <h2 className="text-lg font-bold text-slate-900 mb-4">Available rooms</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {listing.rooms.map((room) => (
                            <div key={room.id} className="border border-slate-200 rounded-lg p-4 bg-white">
                                <h4 className="font-bold text-slate-900">{room.room_type.replace(/_/g, ' ')} Room</h4>
                                <p className="text-sm text-slate-500 mt-1">{room.capacity} capacity • {room.available_slots} slot(s) left</p>
                                {room.monthly_rate && (
                                    <p className="mt-2 text-sm font-semibold text-slate-900">₱{Number(room.monthly_rate).toLocaleString()}/mo</p>
                                )}
                                <p className="text-xs text-slate-400 mt-2 italic">{room.status}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {listing.reviews.length && (
                <div className="mt-12 border-t border-slate-200 pt-8">
                    <h2 className="text-lg font-bold text-slate-900 mb-4">Reviews</h2>
                    <div className="space-y-4">
                        {listing.reviews.map((review) => (
                            <div key={review.id} className="p-4 bg-slate-50 rounded-lg border border-slate-100">
                                <div className="flex justify-between mb-2">
                                    <span className="font-semibold text-slate-900 text-sm">{review.user.name}</span>
                                    <span className="text-indigo-600 font-bold text-sm">{'★'.repeat(review.rating)}</span>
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
