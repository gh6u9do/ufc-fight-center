import { Fragment } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { fetchFighters } from '../api/fighterApi'
import { DivisionSection } from '../features/roster/DivisionSection';
import { DivisionDevider } from '../components/DivisionDevider';
import { RosterFilters } from '../features/roster/RosterFilters';
import { RosterSkeleton } from '../features/roster/RosterSkeleton';
import type { TDivision } from '../types'
import { EmptyState } from '../components/EmptyState';
import { divisionConfig, searchRosterScheme, buildSections } from '../features/roster/roster.config';


export const Route = createFileRoute('/')({
  validateSearch: searchRosterScheme,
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
  const { search = '', selectedDivisions = [] } = Route.useSearch();


  // функция-обработчик клика по таблетке весовой категории
  function handleToggleDivision(title: TDivision | 'all' | 'pound for pound') {
    // если выбраны все весовые категории, то обнуляем массив
    if (title === 'all') {
      // функцией navigate сохраняем все параметры и убираем оттуда дивизионы
      navigate({
        to: '/',
        search: (prev) => ({
          ...prev,
          selectedDivisions: []
        })
      })
      // если выбран какой-то конкретный вес то проверяем есть ли он в массив и переключаем его
    } else {
      // если уже есть такая категория то убираем из параметров
      if (selectedDivisions.includes(title)) {
        navigate({
          to: '/',
          search: (prev) => ({
            ...prev,
            selectedDivisions: (prev.selectedDivisions ?? []).filter((division) => division !== title)
          })
        })
      } else {
        navigate({
          to: '/',
          search: (prev) => ({
            ...prev,
            selectedDivisions: [...(prev.selectedDivisions ?? []), title]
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

  // если данные пока загружаются в первый раз - показываем скелетон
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
  // пустой массив = отображаем все категории
  const visibleConfig = selectedDivisions.length === 0
    ? divisionConfig
    : divisionConfig.filter((d) => selectedDivisions.includes(d.title)
    );

  // собираем секции с бойцами
  const sections = buildSections(visibleConfig, data, search);

  return (
    <section className='flex flex-col gap-6'>
      <RosterFilters
        search={search}
        selectedDivisions={selectedDivisions}
        onSelectedDivisionsChange={handleToggleDivision}
        onSearchChange={handleChangeSearchValue}
        // key помогает держать синхрон внутреннего стейта при внешнем сбросе URL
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
                  selectedDivisions: []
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
