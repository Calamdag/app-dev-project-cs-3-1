export default function Footer() {
    return (
        <footer className="border-t border-gray-200 bg-gray-900 text-white mt-auto">
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start gap-6">
                    <div className="flex items-center gap-2">
                        <span className="bg-yellow-500 text-gray-900 rounded-lg p-1.5">&#x1F50D;</span>
                        <span className="text-sm font-bold text-gray-900 tracking-tight">Campus Lost &amp; Found</span>
                    </div>
                    <p className="text-gray-500 text-sm">
                        © {new Date().getFullYear()} Campus Lost &amp; Found. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
