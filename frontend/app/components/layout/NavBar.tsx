'use client'

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function NavBar() {
    const { user, isAuthenticated, isStudent, isAdmin, logout } = useAuth();
    const router = useRouter();

    const handleLogout = () => {
        logout();
        router.push("/login");
    };

    return (
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-blur]:bg-white/80 border-b border-slate-200">
            <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2">
                    <Link href="/" className="flex items-center gap-2">
                        <span className="bg-indigo-600 text-white rounded-lg p-1.5">&#x1F50D;</span>
                        <span className="text-xl font-bold text-indigo-600 tracking-tight">Campus Lost and Found</span>
                    </Link>
                </div>

                <nav className="hidden md:flex items-center space-x-1">
                    <Link href="/" className="px-3 py-2 text-sm font-medium rounded-md transition-colors text-slate-600 hover:bg-slate-100 hover:text-indigo-600">
                        Browse
                    </Link>
                    {isAuthenticated && (
                        <>
                            <Link href="/dashboard" className="px-3 py-2 text-sm font-medium rounded-md transition-colors text-slate-600 hover:bg-slate-100 hover:text-indigo-600">
                                My Items
                            </Link>
                            {isAdmin && (
                                <Link href="/admin" className="px-3 py-2 text-sm font-medium rounded-md transition-colors text-slate-600 hover:bg-slate-100 hover:text-indigo-600">
                                    Admin
                                </Link>
                            )}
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
            </div>
        </header>
    );
}
