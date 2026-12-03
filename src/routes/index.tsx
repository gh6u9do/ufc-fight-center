import { Fragment } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { fetchFighters } from '../api/fighterApi'
import { DivisionSection } from '../features/roster/DivisionSection';
import { DivisionDevider } from '../components/DivisionDevider';
import { RosterFilters } from '../features/roster/RosterFilters';
import { RosterSkeleton } from '../features/roster/RosterSkeleton';
import { z } from 'zod'
import type { TDivision } from '../types/fighter'

// конфигурация дивизионов: порядок в массиве = порядок секций на странице
type TDivisionConfig = {
  // заголовок секции = значение поля division у бойца (везде lowercase)
  title: TDivision | 'pound for pound'
  // лимит веса, подпись под заголовком
  weightLimit?: string
  // секция pound for pound строится по p4pRank
  isP4P?: boolean
}

const divisionConfig: TDivisionConfig[] = [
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

const divisionSchema = z.enum([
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
const searchScheme = z.object({
  // catch - по дефолту подставляет пустую строку при битом параметре
  search: z.string().catch(''),
  // catch подставляет пустой массив при битом параметре
  divisions: z.array(divisionSchema).catch([]),
})


export const Route = createFileRoute('/')({
  validateSearch: searchScheme,
  component: HomePage
})


function HomePage() {
  // используем useQuery для получения бойцов через API
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['fighters'],
    queryFn: fetchFighters
  });

  const navigate = Route.useNavigate();

  // достаем search параметры из типизированного метода роута, чтобы он подтянул типы из схемы
  const { search, divisions } = Route.useSearch();


  // функция-обработчик клика по таблетке весовой категории
  function handleToggleDivision(title: TDivision | 'all' | 'pound for pound') {
    // если выбраны все весовые категории, то обнуляем массив
    if (title === 'all') {
      // функцией navigate сохраняем все параметры и убираем оттуда дивизионы
      navigate({
        to: '/',
        search: (prev) => ({
          ...prev,
          divisions: []
        })
      })
      // если выбран какой-то конкретный вес то проверяем есть ли он в массив и переключаем его
    } else {
      divisions.includes(title) ?
        // если уже есть такая категория то убираем из параметров
        navigate({
          to: '/',
          search: (prev) => ({
            ...prev,
            divisions: prev.divisions.filter((division) => division !== title)
          })
        })
        :
        navigate({
          to: '/',
          search: (prev) => ({
            ...prev,
            divisions: [...prev.divisions, title]
          })
        })
    }
  }


  // функция обработчик поискового запроса
  function handleChangeSearchValue(value: string) {
    // функцией navigate меняем search параметр
    navigate({
      to: '/',
      search: (prev) => ({
        ...prev,
        search: value
      })
    })
  }

  // если данные пока загружаются показываем скелетон
  if (isPending) {
    return <RosterSkeleton />
  }

  // если при получении возникла ошибка -  показываем сообщение
  if (isError) {
    return (
      <span className='text-center text-ufc-red py-10'>{error.message}</span>
    )
  }

  // фильтруем конфиг в соответствии с выбранными категориями в search params
  // пустой массив = выбраны все категории
  const visibleConfig = divisions.length === 0
    ? divisionConfig
    : divisionConfig.filter((d) => divisions.includes(d.title))

  return (
    <section className='flex flex-col gap-6'>
      <RosterFilters
        search={search}
        selectedDivisions={divisions}
        onSelectedDivisionsChange={handleToggleDivision}
        onSearchChange={handleChangeSearchValue}
      />

      {/* проходим по всем дивизионам и отображаем бойцов */}
      {visibleConfig.map((division, index, arr) => {
        // отдельно отображаем рейтинг P4P с делителем (кроме p4p выбраны еще категории)
        if (division.isP4P && visibleConfig.length > 1) {
          return (
            <Fragment key={division.title}>
              <DivisionSection
                title={division.title}
                fighters={data.filter((fighter) => fighter.p4pRank !== undefined).sort((a, b) => a.p4pRank! - b.p4pRank!)}
                isP4P
              />
              <DivisionDevider />
            </Fragment>
          )
          // отображаем p4p без делителя (выбран только p4p)
        } else if (division.isP4P && visibleConfig.length === 1) {
          return (
            <Fragment key={division.title}>
              <DivisionSection
                title={division.title}
                fighters={data.filter((fighter) => fighter.p4pRank !== undefined).sort((a, b) => a.p4pRank! - b.p4pRank!)}
                isP4P
              />
            </Fragment>
          )
          // отображаем не крайний дивизион с разделителем 
        } else if (index < arr.length - 1) {
          return (
            <Fragment key={division.title}>
              <DivisionSection
                title={division.title}
                fighters={data.filter((fighter) => fighter.division === division.title)}
                weightLimit={division.weightLimit}
              />
              <DivisionDevider />
            </Fragment>
          )
        } else {
          return (
            // последний дивизион показываем без разделителя
            <Fragment key={division.title}>
              <DivisionSection
                title={division.title}
                fighters={data.filter((fighter) => fighter.division === division.title)}
                weightLimit={division.weightLimit}
              />
            </Fragment>
          )
        }
      })}
    </section>
  )
}
