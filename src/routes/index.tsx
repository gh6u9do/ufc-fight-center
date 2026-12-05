import { Fragment } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { fetchFighters } from '../api/fighterApi'
import { DivisionSection } from '../features/roster/DivisionSection';
import { DivisionDevider } from '../components/DivisionDevider';
import { RosterFilters } from '../features/roster/RosterFilters';
import { RosterSkeleton } from '../features/roster/RosterSkeleton';
import { z } from 'zod'
import type { IFighter, TDivision } from '../types/fighter'
import { EmptyState } from '../components/EmptyState';

// конфигурация дивизионов: порядок в массиве = порядок секций на странице
type TDivisionConfig = {
  // заголовок секции = значение поля division у бойца (везде lowercase)
  title: TDivision | 'pound for pound'
  // лимит веса, подпись под заголовком
  weightLimit?: string
  // секция pound for pound строится по p4pRank
  isP4P?: boolean
}

// типизируем объект секции с бойцами
type TDivisionSection = TDivisionConfig & { fighters: IFighter[] };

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
      // если уже есть такая категория то убираем из параметров
      if(divisions.includes(title)) {
        navigate({
          to: '/',
          search: (prev) => ({
            ...prev,
            divisions: prev.divisions.filter((division) => division !== title)
          })
        })
      } else {
        navigate({
          to: '/',
          search: (prev) => ({
            ...prev,
            divisions: [...prev.divisions, title]
          })
        })
      }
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

  // функция собирает отображаемые данные по секциям
  function buildSections(config: TDivisionConfig[], fighters: IFighter[], query: string): TDivisionSection[] {

    // приводим запрос к нормальному виду
    const normolizedQuery = query.trim().toLowerCase();

    // возвращаем отфильтрованный конфиг
    return config
      // убираем p4p если если есть активный поиск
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
    : divisionConfig.filter((d) => divisions.includes(d.title)
    );

  // собираем секции с бойцами
  const sections = buildSections(visibleConfig, data, search);

  return (
    <section className='flex flex-col gap-6'>
      <RosterFilters
        search={search}
        selectedDivisions={divisions}
        onSelectedDivisionsChange={handleToggleDivision}
        onSearchChange={handleChangeSearchValue}
        // key помогает держать синхрон стейта при внешнем сбросе URL
        key={search}
      />
      
      {/* если массив с секциями пуст (бойцов нет) */}
      {sections.length === 0 && (
        <EmptyState 
          title='No fighters found'
          description='Try a different name or reset your filters'
          action={{
            label: 'Reset filters',
            onClick: () => {
              navigate({
                to: '/',
                search: {
                  search: '', 
                  divisions: []
                }
              })
            }
          }}
        />
      )} 

      {/* проходим по всем секциям и отображаем бойцов*/}
      {sections.length > 0 && sections.map((section, index, arr) => {
        // если секция не последняя - показываем ее с делителем
        if (index < arr.length - 1) {
          return (
            <Fragment key={section.title}>
              <DivisionSection
                title={section.title}
                isP4P={section.isP4P}
                weightLimit={section.weightLimit}
                fighters={section.fighters}
              />
              <DivisionDevider />
            </Fragment>
          )
        } else {
          return (
            <Fragment key={section.title}>
              <DivisionSection
                title={section.title}
                isP4P={section.isP4P}
                weightLimit={section.weightLimit}
                fighters={section.fighters}
              />
            </Fragment>
          )
        }

      })}


    </section>
  )
}
