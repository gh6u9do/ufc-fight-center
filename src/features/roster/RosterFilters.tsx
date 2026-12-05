import type { TDivision } from "../../types/fighter"
import { cn } from "../../utils/cn"
import { Fragment } from 'react'
import { useState } from "react"
import { Search, X } from "lucide-react"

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

    // стейт для поля поиска
    const [searchState, setSearchState] = useState(search ?? '');


    // функция сабмита формы с полем поиска
    function submitSearch(e: React.SubmitEvent) {
        // отменяем дефолтное поведение
        e.preventDefault();

        onSearchChange(searchState);
    }

    return (
        <Fragment>

            {/* обёртка выглядит как поле: border и подсветка фокуса на ней, инпут внутри без рамки */}
            <form
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-ufc-card border border-ufc-border focus-within:border-ufc-red transition-colors"
                onSubmit={submitSearch}
            >
                <input
                    type="text"
                    value={searchState}
                    onChange={(e) => setSearchState(e.target.value)}
                    placeholder="Justin Gaethje"
                    className="w-full bg-transparent outline-none text-sm placeholder:text-ufc-muted"
                />
                {searchState.length > 0 ? (
                    <button
                        type='button'
                        onClick={() => {
                            setSearchState('');
                            onSearchChange('');
                        }}
                        aria-label="Clear"
                        className="shrink-0 p-2 -my-1 -mr-1 rounded-md text-ufc-muted hover:text-ufc-red transition-colors cursor-pointer"
                    >
                        <X size={18}></X>
                    </button>
                ) : ''}
                <button
                    type="submit"
                    aria-label="Find"
                    className="shrink-0 p-2 -my-1 -mr-1 rounded-md text-ufc-muted hover:text-white transition-colors cursor-pointer"
                >
                    <Search size={18} />
                </button>
            </form>

            <ul className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin-red p-1">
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
                })}
            </ul>
        </Fragment>
    )

}