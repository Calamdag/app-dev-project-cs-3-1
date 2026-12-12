export default function Footer() {
    return (
        <footer className="border-t border-slate-200 bg-slate-50 mt-auto">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <p className="text-sm text-slate-500 text-center">
                    © {new Date().getFullYear()} Campus Lost & Found. All rights reserved.
                </p>
            </div>
        </footer>
    );
}
