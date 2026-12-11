'use client'

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function NavBar() {
    const { user, isAuthenticated, isStudent, isLandlord, isAdmin, logout } = useAuth();
    const router = useRouter();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setMobileMenuOpen(false);
        router.push("/login");
    };

    const navLink = (href: string, label: string) => (
        <Link
            href={href}
            className="px-3 py-2 text-sm font-medium rounded-md transition-colors text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
        >
            {label}
        </Link>
    );

    const mobileNavLink = (href: string, label: string) => (
        <Link
            href={href}
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 text-sm font-medium rounded-md transition-colors text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
        >
            {label}
        </Link>
    );

    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-blur]:bg-white/80 border-b border-slate-200">
            <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2">
                    <Link href="/" className="flex items-center gap-2">
                        <span className="bg-indigo-600 text-white rounded-lg p-1.5">🏠</span>
                        <span className="text-xl font-bold text-indigo-600 tracking-tight">StudentHive</span>
                    </Link>
                </div>

                <nav className="hidden md:flex items-center space-x-1">
                    {navLink("/", "Browse")}
                    {isAuthenticated && (
                        <>
                            {navLink("/favorites", "Saved")}
                            {isStudent && navLink("/dashboard", "My Bookings")}
                            {isLandlord && navLink("/landlord", "Manage Listings")}
                            {isAdmin && navLink("/dashboard", "Admin")}
                        </>
                    )}
                </nav>

                <div className="hidden md:flex items-center gap-3">
                    {!isAuthenticated ? (
                        <>
                            <Link href="/login" className="text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors">
                                Log in
                            </Link>
                            <Link href="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm">
                                Sign up
                            </Link>
                        </>
                    ) : (
                        <>
                            <span className="text-sm text-slate-500">{user?.name}</span>
                            <button onClick={handleLogout} className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors">
                                Sign out
                            </button>
                        </>
                    )}
                </div>

                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="md:hidden p-2 text-slate-600 hover:text-indigo-600 rounded-md hover:bg-slate-100"
                    aria-label="Open menu"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        {mobileMenuOpen ? (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        ) : (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                        )}
                    </svg>
                </button>
            </div>

            {mobileMenuOpen && (
                <div className="md:hidden border-t border-slate-200 bg-white">
                    <div className="px-4 pt-2 pb-4 space-y-2">
                        {mobileNavLink("/", "Browse")}
                        {isAuthenticated && (
                            <>
                                {mobileNavLink("/favorites", "Saved")}
                                {isStudent && mobileNavLink("/dashboard", "My Bookings")}
                                {isLandlord && mobileNavLink("/landlord", "Manage Listings")}
                                {isAdmin && mobileNavLink("/dashboard", "Admin")}
                            </>
                        )}
                        <div className="border-t border-slate-200 pt-3 space-y-2">
                            {!isAuthenticated ? (
                                <>
                                    <Link
                                        href="/login"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-md"
                                    >
                                        Log in
                                    </Link>
                                    <Link
                                        href="/register"
                                        onClick={() => setMobileMenuOpen(false)}
                                        className="block w-full text-center px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-md hover:bg-indigo-700 transition-colors"
                                    >
                                        Sign up
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <span className="block px-3 py-2 text-sm text-slate-500">{user?.name}</span>
                                    <button
                                        onClick={handleLogout}
                                        className="block w-full text-left px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                    >
                                        Sign out
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
