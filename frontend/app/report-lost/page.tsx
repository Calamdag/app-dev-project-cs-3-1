'use client'

import { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";

export default function ReportLostPage() {
    const { isAuthenticated } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({
        title: '',
        description: '',
        category: 'id_card',
        location: '',
        contact_email: '',
        contact_phone: '',
    });
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) router.push("/login");
    }, [isAuthenticated, router]);

    if (!isAuthenticated) return null;

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setMessage("");
        setSubmitting(true);
        try {
            await api("/items", {
                method: "POST",
                body: JSON.stringify({
                    ...form,
                    type: 'lost',
                }),
            });
            setMessage("Lost item reported successfully!");
            setTimeout(() => router.push("/dashboard"), 800);
        } catch (err: any) {
            setError(err.message || "Failed to report item.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-center gap-2">
                <Link href="/" className="text-gray-600 hover:text-yellow-600 text-sm">&#8592; Browse</Link>
                <span className="text-gray-400 text-sm">&gt;</span>
                <h1 className="text-2xl font-bold text-gray-900">Report Lost Item</h1>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-silver space-y-6">
                {error && (
                    <div className="p-4 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
                        {error}
                    </div>
                )}
                {message && (
                    <div className="p-4 rounded-lg bg-green-50 text-green-700 text-sm border border-green-200">
                        {message}
                    </div>
                )}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Item title</label>
                        <input
                            className="w-full px-4 py-3 rounded-lg border border-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none text-sm text-gray-900 placeholder-text-gray-400"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="e.g. Student ID, Blue Wallet"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                        <textarea
                            className="w-full px-4 py-3 rounded-lg border border-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none text-sm text-gray-900 placeholder-text-gray-400"
                            rows={3}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            placeholder="Where did you lose it? Any identifying details?"
                            required
                        ></textarea>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                            <select
                                className="w-full px-4 py-3 rounded-lg border border-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none text-sm text-gray-900 bg-white appearance-none cursor-pointer"
                                value={form.category}
                                onChange={(e) => setForm({ ...form, category: e.target.value })}
                            >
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
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Location lost</label>
                            <input
                                className="w-full px-4 py-3 rounded-lg border border-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none text-sm text-gray-900 placeholder-text-gray-400"
                                value={form.location}
                                onChange={(e) => setForm({ ...form, location: e.target.value })}
                                placeholder="e.g. Library, CS Department"
                                required
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Contact email</label>
                            <input
                                className="w-full px-4 py-3 rounded-lg border border-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none text-sm text-gray-900 placeholder-text-gray-400"
                                type="email"
                                value={form.contact_email}
                                onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Contact phone (optional)</label>
                            <input
                                className="w-full px-4 py-3 rounded-lg border border-gray-400 focus:ring-2 focus:ring-yellow-500 outline-none text-sm text-gray-900 placeholder-text-gray-400"
                                type="tel"
                                value={form.contact_phone}
                                onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                                placeholder="+63 9xx xxx xxxx"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-yellow-500 text-gray-900 py-3.5 rounded-lg text-sm font-semibold hover:bg-yellow-400 disabled:opacity-70 transition-colors shadow-sm inline-flex items-center justify-center gap-2"
                    >
                        {submitting ? "Reporting..." : "Report Lost Item"}
                    </button>
                </form>
            </div>
        </div>
    );
}
