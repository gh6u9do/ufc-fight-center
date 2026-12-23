import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// типизируем стор
interface CampState {
    // храним id сохраненных бойцов
    savedFightersId: string[],

    // редюсер добавления в бойца в сохраненные
    addToCamp: (fighterId: string) => void,
    // редюсер удаления бойца из сохраненных
    removeFromCampById: (fighterId: string) => void,
}


// хук стор
export const useCampStore = create<CampState>()(
    persist((set) => ({
        // по умолчанию пустой массив
        savedFightersId: [],
        // экшен добавления
        addToCamp: (fighterId) => set((state) =>
            state.savedFightersId.includes(fighterId)
                ? state
                : { savedFightersId: [...state.savedFightersId, fighterId] }
        ),
        // экшен удаления
        removeFromCampById: (fighterId) => set((state) => ({ savedFightersId: state.savedFightersId.filter((id) => id !== fighterId) }))
    }), {
        name: 'user-camp'
    })
)