/** Akbar's photo, used next to the name and at the top of the About panel. */
export function Portrait({ className = '', round = false }: { className?: string; round?: boolean }) {
  return (
    <div className={`aspect-square shrink-0 overflow-hidden bg-[#e9e1d4] shadow-lg ring-[3px] ring-white ${round ? 'rounded-full' : 'rounded-3xl'} ${className}`}>
      <img src="/city/me.jpg" alt="Akbar Permana" className="h-full w-full object-cover" draggable={false} />
    </div>
  );
}
