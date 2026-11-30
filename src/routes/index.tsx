import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { fetchFighters } from '../api/fighterApi'
import { DivisionSection } from '../features/roster/DivisionSection';
import { DivisionDevider } from '../components/DivisionDevider';

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  // используем useQuery для получения бойцов через API
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['fighters'],
    queryFn: fetchFighters
  });

  // если данные пока загружаются показываем загрузку
  if (isPending) {
    return (
      <span className='text-center text-ufc-muted py-10 animate-pulse'>Roster is loading...</span>
    )
  }

  // если при получении возникла ошибка -  показываем сообщение
  if (isError) {
    return (
      <span className='text-center text-ufc-red py-10'>{error.message}</span>
    )
  }

  // достаем только тех кто в рейтинге p4p, фильтруем их по возрастанию
  const filteredP4p = data.filter((fighter) => fighter.p4pRank !== undefined).sort((a, b) => a.p4pRank! - b.p4pRank!);

  // достаем бойцов категории FLYWEIGHT
  const filteredFlyweight = data.filter((fighter) => fighter.division === 'Flyweight');

  // достаем бойцов категории BANTAMWEIGHT
  const filteredBantamweight = data.filter((fighter) => fighter.division === 'Bantamweight');

  // достаем бойцов категории FEATHERWEIGHT
  const filteredFeatherweight = data.filter((fighter) => fighter.division === 'Featherweight');

  // бойцы категории LIGHTWEIGHT
  const filteredLighweight = data.filter((fighter) => fighter.division === 'Lightweight');

  // бойцы категории WELTERWEIGHT
  const filteredWelterweight = data.filter((fighter) => fighter.division === 'Welterweight');

  // бойцы категории MIDDLEWEIGHT
  const filteredMiddleweight = data.filter((fighter) => fighter.division === 'Middleweight');

  // бойцы категории LIGHT HEAVEWEIGHT
  const filteredLightHeaveweight = data.filter((figter) => figter.division === 'Light Heavyweight');
  
  // бойцы категории HEAVYWEIGHT
  const filteredHeavyWeight = data.filter((fighter) => fighter.division === 'Heavyweight' );

  return (
    <section className='flex flex-col gap-6'>
      <DivisionSection
        title='pound for pound'
        fighters={filteredP4p}
        isP4P
      />
      <DivisionDevider />
      <DivisionSection
        title='flyweight'
        weightLimit='125lbs'
        fighters={filteredFlyweight}
      />
      <DivisionDevider />
      <DivisionSection
        title='bantamweight'
        weightLimit='135lbs'
        fighters={filteredBantamweight}
      />
      <DivisionDevider/>
      <DivisionSection
        title='featherweight' 
        weightLimit='145lbs'
        fighters={filteredFeatherweight}
      />
      <DivisionDevider/>
      <DivisionSection 
        title='lighweight'
        weightLimit='155lbs'
        fighters={filteredLighweight}
      />
      <DivisionDevider/>
      <DivisionSection 
        title='welterweight'
        weightLimit='170lbs'
        fighters={filteredWelterweight}
      />
      <DivisionDevider />
      <DivisionSection 
        title='Middleweight'
        weightLimit='185lbs'
        fighters={filteredMiddleweight}
      />
      <DivisionDevider/>
      <DivisionSection 
        title='Light heavyweight'
        weightLimit='205lbs'
        fighters={filteredLightHeaveweight}
      />
      <DivisionDevider/>
      <DivisionSection 
        title='heavyweight'
        weightLimit='265'
        fighters={filteredHeavyWeight}
      />
    </section>
  )
}
