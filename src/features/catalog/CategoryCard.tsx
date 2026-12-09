import { LuArrowUpRight } from 'react-icons/lu';
import { Link } from 'react-router-dom';
import { TiltCard } from '../../animations/TiltCard';
import { CategoryIcon } from '../../components/icons/CategoryIcon';
import type { Category } from '../../domain/types';
import { useStorePaths } from '../../hooks/useStorePaths';

interface CategoryCardProps {
  category: Category;
  index: number;
  productCount: number;
}

export function CategoryCard({ category, index, productCount }: CategoryCardProps) {
  const paths = useStorePaths();
  const formattedIndex = String(index + 1).padStart(2, '0');

  return (
    <div data-reveal-item>
      <TiltCard className="h-full rounded-xl">
        <Link
          to={paths.category(category.slug)}
          className="group flex flex-col justify-between h-full min-h-[220px] rounded-xl border border-line bg-surface p-6 transition-colors hover:border-ink"
        >
          <div className="flex items-start justify-between gap-4">
            <span className="font-mono text-2xl font-medium text-muted-soft tabular-nums">
              {formattedIndex}
            </span>
            <div className="w-11 h-11 rounded-lg bg-paper-deep text-ink flex items-center justify-center group-hover:bg-accent group-hover:text-ink transition-colors">
              <CategoryIcon iconKey={category.iconKey} size={22} />
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-ink group-hover:text-accent-ink transition-colors">
                {category.name}
              </h3>
              <LuArrowUpRight
                size={18}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-muted group-hover:text-ink group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0"
              />
            </div>
            <p className="text-xs text-muted mt-1.5 line-clamp-2 leading-relaxed">
              {category.description}
            </p>
            <p className="font-mono text-xs text-muted mt-3 tabular-nums">
              {productCount} {productCount === 1 ? 'producto' : 'productos'}
            </p>
          </div>
        </Link>
      </TiltCard>
    </div>
  );
}
