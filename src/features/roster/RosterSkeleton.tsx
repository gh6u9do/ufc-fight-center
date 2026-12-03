import { DivisionDevider } from "../../components/DivisionDevider"
import { FighterCardSkeleton } from "./FighterCardSkeleton"

// разная ширина таблеток, чтобы скелетон выглядел естественно
const pillWidths = ['w-12', 'w-32', 'w-24', 'w-28', 'w-24', 'w-24', 'w-24', 'w-32', 'w-36', 'w-28']

// скелетон главной страницы ростера: повторяет структуру фильтров и секций дивизионов
export const RosterSkeleton = () => {
    return (
        <section className="flex flex-col gap-8">
            {/* таблетки фильтров */}
            <ul className="flex items-center gap-2 overflow-hidden pb-2">
                {pillWidths.map((width, index) => (
                    <li key={index}>
                        <div className={`h-7 ${width} rounded-full bg-ufc-card animate-pulse`} />
                    </li>
                ))}
            </ul>

            {/* пара секций из карточек-заглушек */}
            {[15, 4].map((cardsCount, sectionIndex) => (
                <section key={sectionIndex} className="flex flex-col items-center gap-5">
                    {/* заголовок секции */}
                    <header className="w-full flex items-center border-l-4 border-ufc-border pl-4 animate-pulse">
                        <div className="h-8 w-48 rounded bg-ufc-card" />
                    </header>

                    <ul className="w-full flex flex-col gap-4">
                        {Array.from({ length: cardsCount }, (_, cardIndex) => (
                            <li key={cardIndex}>
                                <FighterCardSkeleton />
                            </li>
                        ))}
                    </ul>

                    {sectionIndex === 0 && <DivisionDevider />}
                </section>
            ))}
        </section>
    )
}
