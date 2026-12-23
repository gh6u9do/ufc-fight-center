import z from "zod"
import { type TDivision, type IFighter } from "../../types"

// тип конфигурации дивизионов: порядок в массиве = порядок секций на странице
export type TDivisionConfig = {
    // заголовок секции = значение поля division у бойца (везде lowercase)
    title: TDivision | 'pound for pound'
    // лимит веса, подпись под заголовком
    weightLimit?: string
    // секция pound for pound строится по p4pRank
    isP4P?: boolean
}

// типизируем объект секции с бойцами
export type TDivisionSection = TDivisionConfig & { fighters: IFighter[] };


// схема валидации выбранного дивизиона в search params
export const divisionSchema = z.enum([
    'pound for pound',
    'flyweight',
    'bantamweight',
    'featherweight',
    'lightweight',
    'welterweight',
    'middleweight',
    'light heavyweight',
    'heavyweight',
])

// схема валидации search params
export const searchRosterScheme = z.object({
  // catch - по дефолту подставляет пустую строку при битом параметре
  search: z.string().catch(''),
  // catch подставляет пустой массив при битом параметре
  selectedDivisions: z.array(divisionSchema).catch([]),
}).partial()

// собираем конфиг отображаемых дивизионов
export const divisionConfig: TDivisionConfig[] = [
    { title: 'pound for pound', isP4P: true },
    { title: 'flyweight', weightLimit: '125lbs' },
    { title: 'bantamweight', weightLimit: '135lbs' },
    { title: 'featherweight', weightLimit: '145lbs' },
    { title: 'lightweight', weightLimit: '155lbs' },
    { title: 'welterweight', weightLimit: '170lbs' },
    { title: 'middleweight', weightLimit: '185lbs' },
    { title: 'light heavyweight', weightLimit: '205lbs' },
    { title: 'heavyweight', weightLimit: '265lbs' },
]

// чистая функция собирает отображаемые данные по секциям
export function buildSections(divisionsConfig: TDivisionConfig[], fighters: IFighter[], query: string): TDivisionSection[] {

    // приводим пользовательский запрос к нормальному виду
    const normolizedQuery = query.trim().toLowerCase();

    // возвращаем отфильтрованный конфиг
    return divisionsConfig
        // убираем p4p если есть активный поиск
        .filter((d) => !(normolizedQuery && d.isP4P))
        // наполняем бойцами
        .map((d) => ({
            ...d,
            fighters: (d.isP4P
                ?
                fighters.filter((fighter) => fighter.p4pRank !== undefined).sort((a, b) => a.p4pRank! - b.p4pRank!)
                :
                fighters.filter((fighter) => fighter.division === d.title)
            ).filter((f) => f.name.toLowerCase().includes(normolizedQuery) || (f.nickname?.toLowerCase().includes(normolizedQuery) ?? false))
        }))
        // убираем пустые секции без бойцов
        .filter((section) => section.fighters.length > 0)

}