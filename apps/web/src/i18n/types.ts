import type { en } from './en';

/**
 * The shape every language must fill: the English keys, with each plural
 * `x_other` also requiring the `x_few` and `x_many` forms Ukrainian uses.
 */
type Shape<T> = {
  [
    K in keyof T as K extends `${infer Base}_other`
      ? K | `${Base}_few` | `${Base}_many`
      : K
  ]: T[K] extends string ? string : Shape<T[K]>;
};

export type Translations = Shape<typeof en>;

export const LANGUAGES = ['en', 'uk'] as const;
export type Language = (typeof LANGUAGES)[number];
