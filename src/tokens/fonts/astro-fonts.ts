/**
 * The face lists as Astro's `fonts` setting, for the site's config and for the
 * behaviour tests' site.
 *
 * @packageDocumentation
 */
import { fontProviders } from 'astro/config';
import { families, listFaces, type FamilyId } from './faces.ts';

function describeFamily(id: FamilyId) {
  const { name, cssVariable, fallbacks } = families[id];
  const [first, ...rest] = listFaces()
    .filter(({ family }) => family === id)
    .map(({ weight, style, file }) => ({
      weight,
      style,
      // eslint-disable-next-line @typescript-eslint/naming-convention -- Astro's name for it.
      src: [`./src/tokens/fonts/files/${file}`] as [string],
    }));
  if (first === undefined) throw new Error(`No face of ${name} is listed.`);
  return {
    provider: fontProviders.local(),
    name,
    cssVariable,
    fallbacks: [...fallbacks],
    // No wrong face is shown for the first 3 seconds.
    display: 'block' as const,
    options: { variants: [first, ...rest] as [typeof first, ...typeof rest] },
  };
}

/** One entry for each family. */
export function describeFonts() {
  // The keys of a constant object are its families' ids.
  return (Object.keys(families) as FamilyId[]).map(describeFamily);
}
