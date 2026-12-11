'use client'

import Link from "next/link";

type ListingCardProps = {
    listing: {
        id: number;
        title: string;
        description: string;
        address: string;
        city: string;
        province: string;
        property_type: string;
        price_per_month: number | string;
        amenities: string[];
        images: Array<{ id: number; image_path: string; is_primary: boolean }>;
        landlord: { name: string; };
        rooms: Array<{ available_slots: number; status: string; }>;
        is_available: boolean;
        status: string;
    };
};

const PROPERTY_LABELS: Record<string, string> = {
    dorm: 'Dormitory',
    boarding_house: 'Boarding House',
    apartment: 'Apartment',
    studio: 'Studio Unit',
};

const TYPE_CONFIG: Record<string, { color: string; icon: string }> = {
    dorm: { color: 'bg-blue-50 text-blue-700 border-blue-100', icon: '🏫' },
    boarding_house: { color: 'bg-emerald-50 text-emerald-700 border-emerald-100', icon: '🏠' },
    apartment: { color: 'bg-amber-50 text-amber-700 border-amber-100', icon: '🏢' },
    studio: { color: 'bg-violet-50 text-violet-700 border-violet-100', icon: '🏘️' },
};

export default function ListingCard({ listing }: ListingCardProps) {
    const config = TYPE_CONFIG[listing.property_type] ?? TYPE_CONFIG.dorm;
    const primaryImage = listing.images.find((img) => img.is_primary) ?? listing.images[0];
    const totalSlots = listing.rooms.reduce((sum, r) => sum + r.available_slots, 0);
    const hasAvailability = totalSlots > 0 && listing.is_available;

    return (
        <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition-all duration-200">
            <div className="relative h-56 bg-slate-100 overflow-hidden">
                {primaryImage ? (
                    <img
                        src={`http://127.0.0.1:8000/storage/${primaryImage.image_path}`}
                        alt={listing.title}
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                    />
                ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-slate-400">
                        <span className="text-4xl">{config.icon}</span>
                        <p className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                            {PROPERTY_LABELS[listing.property_type] || listing.property_type}
                        </p>
                    </div>
                )}
                <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-semibold border ${config.color}`}>
                    {PROPERTY_LABELS[listing.property_type] || listing.property_type}
                </span>
                {!hasAvailability && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-red-50 text-red-700 border border-red-200 text-xs font-semibold">
                        Full
                    </span>
                )}
                <button
                    className="absolute bottom-3 right-3 p-2 bg-white/90 backdrop-blur rounded-lg shadow-sm hover:bg-white transition-colors"
                    aria-label="Save listing"
                >
                    <svg className="w-5 h-5 text-slate-600 group-hover:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                </button>
            </div>
            <div className="p-5 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <Link
                        href={`/listings/${listing.id}`}
                        className="text-lg font-bold text-slate-900 hover:text-indigo-600 line-clamp-1 group-hover:text-indigo-600 transition-colors"
                        title={listing.title}
                    >
                        {listing.title}
                    </Link>
                    <span className={`text-xs font-semibold ${
                        hasAvailability ? 'text-emerald-600 bg-emerald-50' : 'text-slate-500 bg-slate-50'
                    } border border-emerald-100/50 px-2 py-0.5 rounded`}>
                        {hasAvailability ? totalSlots + ' open' : 'Unavailable'}
                    </span>
                </div>
                <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                    {listing.description}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-5">
                    {listing.amenities.slice(0, 4).map((amenity) => (
                        <span key={amenity} className="px-2 py-1 rounded bg-slate-100 text-[10px] text-slate-600 border border-slate-200 uppercase tracking-tighter">
                            {amenity.replace(/_/g, ' ')}
                        </span>
                    ))}
                </div>
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
                    <div className="text-left">
                        <p className="text-xl font-bold text-indigo-600">
                            ₱{Number(listing.price_per_month).toLocaleString()}<span className="text-sm font-normal text-slate-500">/mo</span>
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                            {listing.city}, {listing.province}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                            {listing.rooms.length} room(s)
                        </p>
                    </div>
                </div>
            </div>
        </article>
    );
}
