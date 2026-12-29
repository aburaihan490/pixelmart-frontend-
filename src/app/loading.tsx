export default function Loading() {
    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
            <div className="relative h-12 w-12">
                <div className="absolute inset-0 rounded-xl border-4 border-line" />
                <div className="absolute inset-0 animate-spin rounded-xl border-4 border-transparent border-t-primary" />
            </div>
            <p className="text-sm font-medium text-muted">Loading PixelMart…</p>
        </div>
    );
}
