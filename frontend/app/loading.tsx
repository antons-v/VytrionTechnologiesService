export default function Loading() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col animate-pulse">
            <div className="h-16 bg-white border-b border-slate-200" />
            <div className="container mx-auto px-4 py-16 space-y-8">
                <div className="h-12 bg-slate-200 rounded w-1/3 mx-auto" />
                <div className="h-6 bg-slate-200 rounded w-1/2 mx-auto" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-40 bg-slate-200 rounded-2xl" />
                    ))}
                </div>
            </div>
        </div>
    )
}
