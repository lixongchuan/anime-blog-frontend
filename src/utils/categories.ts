export interface CategoryMeta {
  icon: string;
  color: string;
  tint: string;
  border: string;
  gradient: string;
}

const CATEGORY_META: Record<string, CategoryMeta> = {
  全部: {
    icon: '📚',
    color: '#D9809A',
    tint: 'rgba(255, 183, 197, 0.16)',
    border: 'rgba(255, 183, 197, 0.45)',
    gradient: 'linear-gradient(135deg, #FFF6F8, #FFE5EC)',
  },
  生活碎碎念: {
    icon: '🌷',
    color: '#D97A96',
    tint: 'rgba(255, 183, 197, 0.18)',
    border: 'rgba(255, 183, 197, 0.45)',
    gradient: 'linear-gradient(135deg, #FFF3F6, #FFE2EA)',
  },
  股票: {
    icon: '📈',
    color: '#2F8F72',
    tint: 'rgba(47, 143, 114, 0.12)',
    border: 'rgba(47, 143, 114, 0.32)',
    gradient: 'linear-gradient(135deg, #F1FAF6, #E4F5EE)',
  },
  每日简报: {
    icon: '📰',
    color: '#48638E',
    tint: 'rgba(72, 99, 142, 0.12)',
    border: 'rgba(72, 99, 142, 0.32)',
    gradient: 'linear-gradient(135deg, #F4F7FC, #E8EFF9)',
  },
  工具技巧: {
    icon: '🛠️',
    color: '#B57A22',
    tint: 'rgba(181, 122, 34, 0.12)',
    border: 'rgba(181, 122, 34, 0.32)',
    gradient: 'linear-gradient(135deg, #FFF9EE, #FCEFD9)',
  },
  未分类: {
    icon: '📁',
    color: '#7B8494',
    tint: 'rgba(123, 132, 148, 0.12)',
    border: 'rgba(123, 132, 148, 0.3)',
    gradient: 'linear-gradient(135deg, #F7F8FA, #ECEFF3)',
  },
};

export const categoryMeta = (name?: string | null): CategoryMeta =>
  CATEGORY_META[name || '未分类'] || CATEGORY_META['未分类'];

export const DEFAULT_COVERS = [
  '/fengmian/1.jpg', '/fengmian/2.png', '/fengmian/3.jpg',
  '/fengmian/4.jpg', '/fengmian/5.png', '/fengmian/6.jpg',
  '/fengmian/7.png', '/fengmian/8.png', '/fengmian/9.jpg',
  '/fengmian/10.png', '/fengmian/11.png', '/fengmian/12.jpg',
  '/fengmian/13.png', '/fengmian/14.png', '/fengmian/15.jpg',
];

export const resolveMediaUrl = (url?: string | null, mediaBase = ''): string => {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  if (!mediaBase) return url;
  return `${mediaBase}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const getArticleCoverUrl = (article: any, mediaBase = ''): string => {
  if (article?.coverUrl) return resolveMediaUrl(article.coverUrl, mediaBase);
  const index = article?.id ? article.id % DEFAULT_COVERS.length : 0;
  return DEFAULT_COVERS[index];
};
