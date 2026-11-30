import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// типизируем стор
interface CampState {
    // храним id сохраненных бойцов
    fightersId: string[],

    // экшены
    addToCamp: (fighterId: string) => void,
    removeFromCampById: (fighterId: string) => void,
}


// хук стор
export const useCampStore = create<CampState>()(
    persist((set) => ({
        // по умолчанию пустой массив
        fightersId: [],
        // экшен добавления
        addToCamp: (fighterId) => set((state) =>
            state.fightersId.includes(fighterId)
                ? state
                : { fightersId: [...state.fightersId, fighterId] }
        ),
        // экшен удаления
        removeFromCampById: (fighterId) => set((state) => ({ fightersId: state.fightersId.filter((id) => id !== fighterId) }))
    }), {
        name: 'user-camp'
    })
)