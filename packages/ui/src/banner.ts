export interface BannerImage {
  readonly src: string;
  readonly srcSet: string;
  readonly width: number;
  readonly height: number;
  readonly color: string;
}

export function bannerKey(booklet: { readonly type: 'trip' | 'plan'; readonly slug: string }): string {
  return `${booklet.type === 'trip' ? 'travels' : 'booklets'}/${booklet.slug}`;
}
