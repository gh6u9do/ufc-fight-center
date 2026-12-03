import type { TDivision } from "../../types/fighter"
import { cn } from "../../utils/cn"


type TRosterFilters = {
    search?: string,
    onSearchChange: (value: string) => void,
    selectedDivisions: string[],
    onSelectedDivisionsChange: (value: TDivision | 'all' | 'pound for pound') => void
}

// все возможные варианты кнопок (отображаются uppercase через css-класс)
const titles: (TDivision | 'all' | 'pound for pound')[] = [
    'all',
    'pound for pound',
    'flyweight',
    'bantamweight',
    'featherweight',
    'lightweight',
    'welterweight',
    'middleweight',
    'light heavyweight',
    'heavyweight'
]

export const RosterFilters = ({ search, selectedDivisions, onSearchChange, onSelectedDivisionsChange }: TRosterFilters) => {



    return (
        <ul className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin-red">
            {titles.map((title) => {

                // проверяем активна ли кнопка
                const isActive = title === 'all' ? selectedDivisions.length === 0 : selectedDivisions.includes(title);



                return (
                    <li key={title}>
                        <button
                            type="button"
                            onClick={() => onSelectedDivisionsChange(title)}
                            className={cn(
                                "px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap border transition-all cursor-pointer",
                                isActive ? "bg-ufc-red border-ufc-red text-white" : 'bg-ufc-card border-ufc-border text-ufc-muted hover:border-ufc-red'
                            )}
                        >
                            {title}
                        </button>
                    </li>
                )
            }




            )}
        </ul>
    )

}