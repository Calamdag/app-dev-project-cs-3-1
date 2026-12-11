export default function Footer() {
    return (
        <footer className="border-t border-slate-200 bg-slate-50 mt-auto">
            <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span className="bg-indigo-600 text-white rounded-lg p-1.5">🏠</span>
                        <span className="text-base font-bold text-indigo-600 tracking-tight">StudentHive</span>
                    </div>
                    <p className="text-sm text-slate-500">
                        © {new Date().getFullYear()} StudentHive. All rights reserved.
                    </p>
                    <div className="text-xs text-slate-400">
                        Built with Next.js and Laravel.
                    </div>
                </div>
            </div>
        </footer>
    );
}
