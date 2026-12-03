import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { useCampStore } from '../features/camp/useCampStore'
import { Link } from '@tanstack/react-router'
import { fetchFighters } from '../api/fighterApi'
import { FighterCard } from '../features/roster/FighterCard'

export const Route = createFileRoute('/camp')({
  component: RouteComponent,
})

function RouteComponent() {

  // получаем id бойцов из стора
  const fightersId = useCampStore((state) => state.fightersId);

  // получаем бойцов через api
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['fighters'],
    queryFn: fetchFighters
  })

  // если там никого нет показывваем empty screen 
  if (fightersId.length < 1) {
    return (
      <section className='w-full h-full flex-1 flex flex-col gap-2 items-center justify-center'>
        <p className='text-center'>There aren`t any fighters</p>
        <Link
          to='/'
          className='border border-ufc-red py-2 px-4'
        >Choose in roster</Link>
      </section>
    )
  }

  // если получаем данные в первый раз отображаем загрузку
  if (isPending) {
    return (
      <div>Loading...</div>
    )
  }

  if(isError) {
    return (
      <div>Damn... error: {error.message}</div>
    )
  }

  // достаем бойцов только добавленных в избранное
  const savedFighters = data?.filter((fighter) => fightersId.includes(fighter.id));

  return (
    <section>
      <ul className='flex flex-col gap-4'>
        {savedFighters?.map((fighter) => (
          <li key={fighter.id}>
              <FighterCard 
                fighter={fighter}
                listType='standard'
              />
          </li>
        ))}

      </ul>
    </section>
  )
}
