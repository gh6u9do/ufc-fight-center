// скелетон повторяет габариты FighterCard
export const FighterCardSkeleton = () => {
    return (
        <div className="flex items-center justify-between gap-3.5 p-3.5 bg-ufc-card rounded-md animate-pulse">
            {/* аватар */}
            <div className="w-14 h-14 rounded-full bg-ufc-border shrink-0" />

            {/* никнейм, имя, рекорд */}
            <div className="flex flex-col items-center gap-2 flex-1 min-w-0">
                <div className="h-3 w-24 rounded bg-ufc-border" />
                <div className="h-4 w-36 rounded bg-ufc-border" />
                <div className="h-3 w-16 rounded bg-ufc-border" />
            </div>

            {/* бейдж ранга */}
            <div className="w-8 h-8 rounded-[4px] bg-ufc-border shrink-0" />
        </div>
    )
}
