'use client'

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function CreateListingPage() {
    const { isAuthenticated, isLandlord } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (typeof window === 'undefined') return;
        if (!isAuthenticated) router.push("/login");
        else if (!isLandlord) router.push("/");
    }, [isAuthenticated, isLandlord, router]);

    if (typeof window === 'undefined' || !isAuthenticated) return null;
    if (!isLandlord) {
        return (
            <div className="max-w-2xl mx-auto py-12 px-4 text-center">
                <h1 className="text-2xl font-bold text-slate-900 mb-2">Landlord account required</h1>
                <p className="text-slate-600 mb-6">Only landlords can create listings.</p>
                <Link href="/" className="text-indigo-600 hover:underline">Back to browse</Link>
            </div>
        );
    }

    const [form, setForm] = useState({
        title: '',
        description: '',
        address: '',
        city: '',
        province: '',
        property_type: 'dorm',
        price_per_month: '',
        amenities: '',
        contact_phone: '',
        contact_email: '',
        status: 'draft',
        is_available: true,
    });
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setMessage("");
        setError("");
        setSubmitting(true);
        try {
            await api("/listings", {
                method: "POST",
                body: JSON.stringify({
                    ...form,
                    price_per_month: parseFloat(form.price_per_month) || 0,
                    amenities: form.amenities.split(",").map((a) => a.trim()).filter(Boolean),
                    is_available: form.is_available,
                }),
            });
            setMessage("Listing created successfully!");
            setTimeout(() => router.push("/landlord"), 800);
        } catch (err: any) {
            setError(err.message || "Failed to create listing.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-center gap-2">
                <Link href="/landlord" className="text-indigo-600 hover:underline">← Back to manage</Link>
                <span className="text-slate-400">&gt;</span>
                <h1 className="text-2xl font-bold text-slate-900">Create Listing</h1>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-xl shadow-sm border border-slate-200 space-y-6">
                {error && (
                    <div className="p-3 rounded bg-red-50 text-red-700 text-sm border border-red-100">
                        {error}
                    </div>
                )}
                {message && (
                    <div className="p-3 rounded bg-green-50 text-green-700 text-sm border border-green-100">
                        {message}
                    </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Listing title</label>
                            <input
                                className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                placeholder="e.g. Greenview Student Dormitory"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Property type</label>
                            <select
                                className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={form.property_type}
                                onChange={(e) => setForm({ ...form, property_type: e.target.value })}
                            >
                                <option value="dorm">Dormitory</option>
                                <option value="boarding_house">Boarding House</option>
                                <option value="apartment">Apartment</option>
                                <option value="studio">Studio Unit</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea
                            className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            rows={3}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Describe your property..."
                            required
                        ></textarea>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                            <input
                                className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                            <input
                                className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={form.city}
                                onChange={(e) => setForm({ ...form, city: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Province</label>
                            <input
                                className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={form.province}
                                onChange={(e) => setForm({ ...form, province: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Price per month (₱)</label>
                            <input
                                className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                type="number"
                                value={form.price_per_month}
                                onChange={(e) => setForm({ ...form, price_per_month: e.target.value })}
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Amenities (comma-separated)</label>
                        <input
                            className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={form.amenities}
                            onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                            placeholder="wifi, laundry, air_conditioning, kitchen"
                        />
                        <p className="text-xs text-slate-500 mt-1">e.g. wifi, laundry, air_conditioning, kitchen, parking</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Contact phone</label>
                            <input
                                className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={form.contact_phone}
                                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Contact email</label>
                            <input
                                className="w-full px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                type="email"
                                value={form.contact_email}
                                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                            />
                        </div>
                    </div>
                    <div className="flex items-start gap-2">
                        <input
                            id="is_available"
                            type="checkbox"
                            checked={form.is_available}
                            onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
                            className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="is_available" className="text-sm text-slate-700">Is available for rent</label>
                    </div>
                    <div className="flex items-center gap-2">
                        <label className="text-sm text-slate-700">Status</label>
                        <select
                            value={form.status}
                            onChange={(e) => setForm({ ...form, status: e.target.value })}
                            className="px-3 py-2 rounded border border-slate-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                        >
                            <option value="draft">Draft</option>
                            <option value="published">Published</option>
                            <option value="archived">Archived</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-indigo-600 text-white py-2.5 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-70 transition-colors"
                    >
                        {submitting ? "Creating..." : "Create Listing"}
                    </button>
                </form>
            </div>
        </div>
    );
}
