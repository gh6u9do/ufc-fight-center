import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useCampStore } from '../features/camp/useCampStore'
import { fetchFighters } from '../api/fighterApi'
import { searchRosterScheme, divisionConfig, buildSections } from '../features/roster/roster.config'
import { RosterSkeleton } from '../features/roster/RosterSkeleton'
import { RosterFilters } from '../features/roster/RosterFilters'
import { EmptyState } from '../components/EmptyState'
import { type TDivision } from '../types'
import { Fragment } from 'react/jsx-runtime'
import { DivisionSection } from '../features/roster/DivisionSection'
import { DivisionDevider } from '../components/DivisionDevider'

export const Route = createFileRoute('/camp')({
  validateSearch: searchRosterScheme,
  component: RouteComponent,
})

function RouteComponent() {
  // получаем id избранных бойцов из стора
  const savedFightersId = useCampStore((state) => state.savedFightersId);

  // получаем бойцов через api
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['fighters'],
    queryFn: fetchFighters,
    enabled: savedFightersId.length > 0
  })

  const navigate = Route.useNavigate();

  // достаем search параметры
  const { selectedDivisions = [], search = '' } = Route.useSearch();



  // функция-обработчик клика по таблетке весовой категории
  function handleToggleDivision(title: TDivision | 'all' | 'pound for pound') {
    // если выбраны все весовые категории, то обнуляем массив
    if (title === 'all') {
      // функцией navigate сохраняем все параметры и убираем оттуда дивизионы
      navigate({
        to: '/camp',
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
          to: '/camp',
          search: (prev) => ({
            ...prev,
            selectedDivisions: (prev.selectedDivisions ?? []).filter((division) => division !== title)
          })
        })
      } else {
        navigate({
          to: '/camp',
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
      to: '/camp',
      search: (prev) => ({
        ...prev,
        search: value
      })
    })
  }


  // если в сохраненных бойцах никого нет показывваем empty screen 
  if (savedFightersId.length === 0) {
    return (
      <EmptyState
        title='No fighters found'
        description='Try to add someone to favourite'
        action={{
          label: 'Go to home page',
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
    )
  }

  // если получаем данные в первый раз отображаем скелетон
  if (isPending) {
    return (
      <RosterSkeleton />
    )
  }

  if (isError) {
    return (
      <div>Damn... error: {error.message}</div>
    )
  }

  // достаем только добавленных в избранное бойцов
  const savedFighters = data?.filter((fighter) => savedFightersId.includes(fighter.id));

  // фильтруем конфиг в зависимости от выбранных весовых категорий
  const visibleConfig = selectedDivisions.length === 0 
    ? divisionConfig
    : divisionConfig.filter((d) => selectedDivisions.includes(d.title)
  );

  // собираем секции с бойцами
  const sections = buildSections(visibleConfig, savedFighters, search);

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
                    to: '/camp',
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
