import { Link } from 'react-router-dom'

export function CategoryCard({ category, name }) {
  return (
    <Link to={`/category/${category.slug}`} className="group block">
      <div className="aspect-square overflow-hidden rounded-2xl border border-line bg-ivory-3 transition-all group-hover:border-navy group-hover:shadow-[0_10px_24px_rgba(20,33,61,.12)]">
        {category.image_url ? (
          <img
            src={category.image_url}
            alt={name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-3xl text-gold">
            {name.charAt(0)}
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-sm font-medium text-navy group-hover:text-gold">
        {name}
      </p>
    </Link>
  )
}
