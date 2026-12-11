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
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Listing not found</h1>
                <Link href="/" className="text-indigo-600 hover:underline">Back to browse</Link>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-center gap-2">
                <Link href="/" className="text-indigo-600 hover:underline">← Browse</Link>
                <span className="text-slate-400">&gt;</span>
                <h1 className="text-2xl font-bold text-slate-900">Request Booking</h1>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
                <h2 className="font-bold text-slate-900">{listing.title}</h2>
                <p className="text-sm text-slate-600">{listing.city}, {listing.province}</p>
                <p className="text-sm font-semibold text-slate-900 mt-1">₱{Number(listing.price_per_month).toLocaleString()}/mo</p>
            </div>

            {error && (
                <div className="mb-4 p-3 rounded bg-red-50 text-red-700 text-sm border border-red-100">
                    {error}
                </div>
            )}
            {message && (
                <div className="mb-4 p-3 rounded bg-green-50 text-green-700 text-sm border border-green-100">
                    {message}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Message to landlord</label>
                    <textarea
                        className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                        rows={3}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder="Introduce yourself and your move-in plans..."
                    ></textarea>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Preferred move-in date</label>
                    <input
                        className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                        type="date"
                        value={form.move_in_date}
                        onChange={(e) => setForm({ ...form, move_in_date: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Room (optional)</label>
                    <select
                        className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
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
                    className="w-full bg-indigo-600 text-white py-2.5 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-70 transition-colors"
                >
                    {submitting ? "Sending..." : "Send Booking Request"}
                </button>
            </form>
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

    return (
        <div className="min-h-[calc(100vh-160px)]">
            <Suspense fallback={<ListingIdFallback />}>
                <BookingForm />
            </Suspense>
        </div>
    );
}
