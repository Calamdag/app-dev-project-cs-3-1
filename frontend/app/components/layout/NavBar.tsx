'use client'

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function NavBar() {
    const { user, isAuthenticated, isStudent, isLandlord, isAdmin, logout } = useAuth();
    const router = useRouter();

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
            <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2">
                    <Link href="/" className="text-xl font-bold text-indigo-600 tracking-tight">
                        StudentHive
                    </Link>
                    <span className="ml-2 text-xs font-medium text-slate-500 uppercase tracking-wider">
                        Dorm & Boarding Marketplace
                    </span>
                </div>

                <nav className="hidden md:flex space-x-8">
                    <Link href="/" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
                        Browse
                    </Link>
                    {isAuthenticated && (
                        <>
                            <Link href="/favorites" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
                                Favorites
                            </Link>
                            {isStudent && (
                                <Link href="/dashboard" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
                                    My Bookings
                                </Link>
                            )}
                            {isLandlord && (
                                <Link href="/landlord" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
                                    Manage Listings
                                </Link>
                            )}
                            {isAdmin && (
                                <Link href="/dashboard" className="text-sm font-medium text-slate-600 hover:text-indigo-600">
                                    Admin
                                </Link>
                            )}
                        </>
                    )}
                </nav>

                <div className="flex items-center gap-3">
                    {!isAuthenticated ? (
                        <>
                            <Link href="/login" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                                Log in
                            </Link>
                            <Link href="/register" className="text-sm font-medium bg-indigo-600 text-white px-3 py-1.5 rounded-md hover:bg-indigo-700 transition-colors">
                                Sign up
                            </Link>
                        </>
                    ) : (
                        <>
                            <span className="text-sm text-slate-500">{user?.name}</span>
                            <button onClick={handleLogout} className="text-sm font-medium text-red-600 hover:text-red-700 transition-colors">
                                Log out
                            </button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
