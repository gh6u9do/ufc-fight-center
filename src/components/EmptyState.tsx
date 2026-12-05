

type TEmptyState = {
    title: string,
    description?: string,
    // объект для кнопки действия в компоненте
    action?: {
        label: string,
        onClick: () => void
    }
}


export const EmptyState = ({title, description, action}: TEmptyState) => {

    return (
        <section className="flex flex-col items-center gap-3 w-full my-auto py-10 text-center">
            <h2 className="text-xl font-extrabold uppercase italic tracking-wide text-ufc-text">{title}</h2>
            {description && (
                <p className="text-sm text-ufc-muted">{description}</p>
            )}
            {action && (
                <button
                    type="button"
                    onClick={action.onClick}
                    className="mt-2 px-4 py-2 rounded-full border border-ufc-border text-xs font-bold uppercase tracking-wider text-ufc-muted hover:border-ufc-red hover:text-ufc-text transition-colors cursor-pointer"
                >
                    {action.label}
                </button>
            )}
        </section>
    )
}