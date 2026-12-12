'use client'

import Link from "next/link";

type ItemCardProps = {
    item: {
        id: number;
        title: string;
        description: string;
        type: string;
        category: string;
        location: string;
        status: string;
        contact_email: string;
        contact_phone?: string | null;
        images: Array<{ id: number; image_path: string }>;
        user: { name: string; };
        created_at: string;
    };
};

const TYPE_CONFIG: Record<string, { color: string; bg: string; icon: string }> = {
    lost: { color: 'text-red-600', bg: 'bg-red-50 border-red-200', icon: '&#x1F50D;' },
    found: { color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', icon: '&#x1F4E6;' },
};

const CATEGORY_LABELS: Record<string, string> = {
    id_card: 'ID Card',
    wallet: 'Wallet',
    keys: 'Keys',
    phone: 'Phone',
    laptop: 'Laptop',
    bag: 'Bag',
    book: 'Book',
    other: 'Other',
};

export default function ItemCard({ item }: ItemCardProps) {
    const config = TYPE_CONFIG[item.type] ?? TYPE_CONFIG.found;
    const firstImage = item.images[0];

    return (
        <article className="flex flex-col overflow-hidden rounded-2xl border border-silver bg-white shadow-sm hover:shadow-md transition-all duration-300 group">
            <div className="relative h-60 bg-silver overflow-hidden">
                {firstImage ? (
                    <img
                        src={`http://127.0.0.1:8000/storage/${firstImage.image_path}`}
                        alt={item.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                    />
                ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-gray-400">
                        <span className="text-4xl">{config.icon}</span>
                    </div>
                )}
                <span className={`absolute top-4 left-4 px-3 py-1.5 rounded-md text-xs font-semibold border ${config.color} ${config.bg}`}>
                    {item.type === 'lost' ? 'Lost' : 'Found'}
                </span>
                {item.status === 'resolved' && (
                    <span className="absolute top-4 right-4 px-3 py-1.5 rounded-md bg-green-100 text-green-700 border border-green-200 text-xs font-semibold">
                        Resolved
                    </span>
                )}
            </div>
            <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <Link
                        href={`/items/${item.id}`}
                        className="text-lg font-bold text-gray-900 hover:text-yellow-600 line-clamp-1 group-hover:text-yellow-600 transition-colors"
                        title={item.title}
                    >
                        {item.title}
                    </Link>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                    {item.description}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-5">
                    <span className={`px-2.5 py-1 rounded bg-gray-900/10 text-[10px] text-gray-600 border border-gray-300 uppercase tracking-tighter`}>
                        {CATEGORY_LABELS[item.category] || item.category}
                    </span>
                    <span className={`px-2.5 py-1 rounded bg-gray-900/10 text-[10px] text-gray-600 border border-gray-300 uppercase tracking-tighter`}>
                        {item.location}
                    </span>
                </div>
                <div className="mt-auto flex items-center justify-between pt-5 border-t border-silver">
                    <div className="text-left">
                        <p className="text-xs text-gray-500 uppercase tracking-wider">Reported by</p>
                        <p className="text-sm font-medium text-gray-900">{item.user.name}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-500">
                            {new Date(item.created_at).toLocaleDateString()}
                        </p>
                    </div>
                </div>
            </div>
        </article>
    );
}
