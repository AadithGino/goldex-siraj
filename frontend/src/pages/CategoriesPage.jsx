import { useTranslation } from 'react-i18next'
import { CategoryCard } from '@/components/home/CategoryCard'
import { InfiniteCardCarousel } from '@/components/home/InfiniteCardCarousel'
import { useCategories } from '@/hooks/useCategories'
import { useContentLang } from '@/hooks/useContentLang'
import { pickField } from '@/lib/contentLocale'

export function CategoriesPage() {
  const { t } = useTranslation(['home', 'common'])
  const lang = useContentLang()
  const { data: categories, isLoading } = useCategories()
  const topLevel = (categories || []).filter((category) => !category.parent_id)

  return (
    <InfiniteCardCarousel
      items={topLevel}
      isLoading={isLoading}
      getKey={(category) => category.id}
      eyebrow={t('home:categoriesEyebrow')}
      title={t('home:shopByCategory')}
      description={t('home:categoriesDirectoryDesc')}
      skeletonClassName="aspect-square h-auto"
      renderItem={(category) => (
        <CategoryCard category={category} name={pickField(category, 'name', lang)} />
      )}
    />
  )
}
