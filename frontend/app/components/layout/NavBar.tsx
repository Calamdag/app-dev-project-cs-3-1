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
        <header className="sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-blur]:bg-white/80 border-b border-silver">
            <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-2">
                    <Link href="/" className="flex items-center gap-2">
                        <span className="bg-yellow-500 text-gray-900 rounded-lg p-1.5">🔍</span>
                        <span className="text-xl font-bold text-gray-900 tracking-tight">Campus Lost &amp; Found</span>
                    </Link>
                </div>

                <nav className="hidden md:flex items-center space-x-1">
                    <Link href="/" className="px-3 py-2 text-sm font-medium rounded-md transition-colors text-slate-600 hover:bg-silver hover:text-gray-900">
                        Browse
                    </Link>
                    {isAuthenticated && (
                        <>
                            <Link href="/dashboard" className="px-3 py-2 text-sm font-medium rounded-md transition-colors text-slate-600 hover:bg-silver hover:text-gray-900">
                                My Items
                            </Link>
                            {isAdmin && (
                                <Link href="/admin" className="px-3 py-2 text-sm font-medium rounded-md transition-colors text-slate-600 hover:bg-silver hover:text-gray-900">
                                    Admin
                                </Link>
                            )}
                        </>
                    )}
                </nav>

                <div className="hidden md:flex items-center gap-3">
                    {!isAuthenticated ? (
                        <>
                            <Link href="/login" className="text-sm font-medium text-gray-900 hover:text-yellow-500 transition-colors">
                                Log in
                            </Link>
                            <Link href="/register" className="bg-yellow-500 text-gray-900 px-4 py-2 rounded-md text-sm font-medium hover:bg-yellow-400 transition-colors shadow-sm">
                                Sign up
                            </Link>
                        </>
                    ) : (
                        <>
                            <span className="text-sm text-gray-600">{user?.name}</span>
                            <button onClick={handleLogout} className="text-sm font-medium text-gray-600 hover:text-yellow-500 transition-colors">
                                Sign out
                            </button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
