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
    lost: { color: 'bg-red-50 text-red-700 border-red-100', bg: 'from-red-50/50 to-orange-50/50', icon: '🔍' },
    found: { color: 'bg-emerald-50 text-emerald-700 border-emerald-100', bg: 'from-emerald-50/50 to-green-50/50', icon: '📦' },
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
        <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-lg transition-all duration-300">
            <div className="relative h-60 bg-gradient-to-b from-slate-100 to-slate-200 overflow-hidden">
                {firstImage ? (
                    <img
                        src={`http://127.0.0.1:8000/storage/${firstImage.image_path}`}
                        alt={item.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                    />
                ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-slate-400">
                        <span className="text-4xl">{config.icon}</span>
                    </div>
                )}
                <span className={`absolute top-4 left-4 px-3 py-1.5 rounded-md text-xs font-semibold border ${config.color}`}>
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
                        className="text-lg font-bold text-slate-900 hover:text-indigo-600 line-clamp-1"
                        title={item.title}
                    >
                        {item.title}
                    </Link>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                    {item.description}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-5">
                    <span className={`px-2.5 py-1 rounded bg-slate-100 text-[10px] text-slate-600 border border-slate-200 uppercase tracking-tighter`}>
                        {CATEGORY_LABELS[item.category] || item.category}
                    </span>
                    <span className={`px-2.5 py-1 rounded bg-slate-100 text-[10px] text-slate-600 border border-slate-200 uppercase tracking-tighter`}>
                        {item.location}
                    </span>
                </div>
                <div className="mt-auto flex items-center justify-between pt-5 border-t border-slate-100">
                    <div className="text-left">
                        <p className="text-xs text-slate-500 uppercase tracking-wider">Reported by</p>
                        <p className="text-sm font-medium text-slate-900">{item.user.name}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-500">
                            {new Date(item.created_at).toLocaleDateString()}
                        </p>
                    </div>
                </div>
            </div>
        </article>
    );
}
