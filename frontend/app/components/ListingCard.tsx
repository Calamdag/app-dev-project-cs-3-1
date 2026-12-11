'use client'

import Link from "next/link";

type ListingCardProps = {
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
};

const PROPERTY_LABELS: Record<string, string> = {
    dorm: 'Dormitory',
    boarding_house: 'Boarding House',
    apartment: 'Apartment',
    studio: 'Studio Unit',
};

const TYPE_COLORS: Record<string, string> = {
    dorm: 'bg-blue-50 text-blue-700 border-blue-100',
    boarding_house: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    apartment: 'bg-amber-50 text-amber-700 border-amber-100',
    studio: 'bg-violet-50 text-violet-700 border-violet-100',
};

export default function ListingCard({ listing }: { listing: ListingCardProps }) {
    const primaryImage = listing.images.find((img) => img.is_primary) ?? listing.images[0];
    const totalSlots = listing.rooms.reduce((sum, r) => sum + r.available_slots, 0);
    const hasAvailability = totalSlots > 0;

    return (
        <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200">
            <div className="relative h-48 bg-slate-100 overflow-hidden">
                {primaryImage ? (
                    <img
                        src={`http://127.0.0.1:8000/storage/${primaryImage.image_path}`}
                        alt={listing.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                    />
                ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-slate-400">
                        <span className="text-2xl">{propertyTypeIcon(listing.property_type)}</span>
                        <p className="mt-1 text-xs font-medium uppercase tracking-wider">
                            {PROPERTY_LABELS[listing.property_type] || listing.property_type}
                        </p>
                    </div>
                )}
                <span className={`absolute top-3 left-3 px-2 py-0.5 rounded text-xs font-semibold ${TYPE_COLORS[listing.property_type] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                    {PROPERTY_LABELS[listing.property_type] || listing.property_type}
                </span>
                {!hasAvailability && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-red-100 text-red-700 text-xs font-semibold border border-red-200">
                        Full
                    </span>
                )}
            </div>
            <div className="p-4 flex-1 flex flex-col">
                <div className="flex justify-between items-start">
                    <Link
                        href={`/listings/${listing.id}`}
                        className="text-lg font-bold text-slate-900 hover:text-indigo-600 line-clamp-1"
                        title={listing.title}
                    >
                        {listing.title}
                    </Link>
                </div>
                <p className="mt-1 text-sm text-slate-500 line-clamp-2">
                    {listing.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                    {listing.amenities.slice(0, 4).map((amenity) => (
                        <span key={amenity} className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                            {amenity.replace(/_/g, ' ')}
                        </span>
                    ))}
                </div>
                <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100">
                    <div className="text-left">
                        <p className="text-sm font-semibold text-slate-900">
                            ₱{Number(listing.price_per_month).toLocaleString()}/mo
                        </p>
                        <p className="text-xs text-slate-500">
                            {listing.city}, {listing.province}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className={`text-sm font-semibold ${hasAvailability ? 'text-emerald-700' : 'text-slate-400'}`}>
                            {hasAvailability ? totalSlots + ' slots' : 'Fully booked'}
                        </p>
                    </div>
                </div>
            </div>
        </article>
    );
}

function propertyTypeIcon(type: string): string {
    switch (type) {
        case 'dorm': return '🏫';
        case 'boarding_house': return '🏠';
        case 'apartment': return '🏢';
        case 'studio': return '🏘️';
        default: return '🏠';
    }
}
