'use client'

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";

const ListingIdFallback = () => (
    <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="flex justify-center space-x-2">
            {[1, 2, 3].map((i) => (
                <div key={i} className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
            ))}
        </div>
    </div>
);

const BookingForm = () => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const listingId = searchParams.get("listing_id");

    const [listing, setListing] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [form, setForm] = useState({
        room_id: '',
        message: '',
        move_in_date: '',
    });

    useEffect(() => {
        if (!listingId) {
            setError("No listing specified.");
            setLoading(false);
            return;
        }
        api(`/listings/${listingId}`)
            .then((d) => { setListing(d); setLoading(false); })
            .catch(() => { setError("Could not load listing."); setLoading(false); });
    }, [listingId]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setMessage("");
        setSubmitting(true);
        try {
            await api("/bookings", {
                method: "POST",
                body: JSON.stringify({
                    listing_id: parseInt(listingId!),
                    room_id: form.room_id || null,
                    message: form.message || null,
                    move_in_date: form.move_in_date || null,
                }),
            });
            setMessage("Booking request sent successfully!");
            setTimeout(() => router.push("/dashboard"), 800);
        } catch (err: any) {
            setError(err.message || "Failed to send booking request.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="max-w-2xl mx-auto py-12 px-4 text-center">
            <div className="flex justify-center space-x-2">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-8 w-8 rounded-full bg-slate-200 animate-pulse" />
                ))}
            </div>
        </div>
    );

    if (!listing) {
        return (
            <div className="max-w-2xl mx-auto py-12 px-4 text-center">
                <div className="max-w-sm mx-auto">
                    <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 mb-2">Listing not found</h1>
                    <Link href="/" className="text-indigo-600 hover:underline">Back to browse</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-160px)]">
            <Suspense fallback={<ListingIdFallback />}>
                <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
                    <div className="mb-8 flex items-center gap-2">
                        <Link href="/" className="text-indigo-600 hover:underline text-sm">← Browse</Link>
                        <span className="text-slate-400 text-sm">&gt;</span>
                        <h1 className="text-2xl font-bold text-slate-900">Request Booking</h1>
                    </div>

                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 mb-8 shadow-sm">
                        <div className="flex items-start gap-4">
                            {listing.images?.[0] && (
                                <img src={`http://127.0.0.1:8000/storage/${listing.images[0].image_path}`} alt={listing.title} className="w-24 h-24 rounded-xl object-cover border border-slate-200 shrink-0" />
                            )}
                            <div className="flex-1">
                                <h2 className="font-bold text-slate-900">{listing.title}</h2>
                                <p className="text-sm text-slate-600">{listing.city}, {listing.province}</p>
                                <p className="text-sm font-semibold text-indigo-600 mt-1">₱{Number(listing.price_per_month).toLocaleString()}/mo</p>
                            </div>
                        </div>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 rounded-lg bg-red-50 text-red-700 text-sm border border-red-100">
                            {error}
                        </div>
                    )}
                    {message && (
                        <div className="mb-6 p-4 rounded-lg bg-emerald-50 text-emerald-700 text-sm border border-emerald-100">
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Message to landlord</label>
                            <textarea
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm text-slate-900 placeholder-text-slate-400"
                                rows={4}
                                value={form.message}
                                onChange={(e) => setForm({ ...form, message: e.target.value })}
                                placeholder="Introduce yourself and your move-in plans..."
                            ></textarea>
                            <p className="text-xs text-slate-400 mt-2">Tell the landlord a bit about yourself.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Preferred move-in date</label>
                            <input
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm text-slate-900"
                                type="date"
                                value={form.move_in_date}
                                onChange={(e) => setForm({ ...form, move_in_date: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Room (optional)</label>
                            <select
                                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-sm bg-white"
                                value={form.room_id}
                                onChange={(e) => setForm({ ...form, room_id: e.target.value })}
                            >
                                <option value="">Any available room</option>
                                {listing.rooms?.map((room: any) => (
                                    <option key={room.id} value={room.id}>
                                        {room.room_type.replace(/_/g, ' ')} — {room.available_slots} slot(s) left
                                    </option>
                                ))}
                            </select>
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full bg-indigo-600 text-white py-3.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 disabled:opacity-70 transition-colors shadow-sm inline-flex items-center justify-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Sending...
                                </>
                            ) : "Send Booking Request"}
                        </button>
                    </form>
                </div>
            </Suspense>
        </div>
    );
};

export default function CreateBookingPage() {
    const { isAuthenticated, isStudent } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isAuthenticated) router.push("/login");
        else if (!isStudent) router.push("/");
    }, [isAuthenticated, isStudent, router]);

    if (!isAuthenticated || !isStudent) return null;

    return <BookingForm />;
}
