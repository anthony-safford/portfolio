import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { describeFonts } from './astro-fonts.ts';
import { families, listFaces } from './faces.ts';

const folder = new URL('files/', import.meta.url);
const licences = new URL('../../../public/licences/fonts/', import.meta.url);

const listedFiles = listFaces()
  .map(({ file }) => file)
  .toSorted();

describe('the shipped fonts', () => {
  // [utest->req~fonts-set~2]
  it('are a file for every listed face and no other', () => {
    expect(readdirSync(folder).toSorted()).toEqual(listedFiles);
  });

  // [utest->req~fonts-set~2]
  it('are what the build is told to ship', () => {
    const told = describeFonts().flatMap(({ options }) =>
      options.variants.flatMap((variant) => variant.src),
    );
    expect(told.toSorted()).toEqual(listedFiles.map((file) => `./src/tokens/fonts/files/${file}`));
  });

  // [utest->req~fonts-set~2]
  it('cover all six families', () => {
    expect(new Set(listFaces().map(({ family }) => family))).toEqual(
      new Set(Object.keys(families)),
    );
    expect(Object.keys(families)).toHaveLength(6);
  });

  // [utest->req~fonts-set~2]
  it.each(listedFiles)('hold %s as WOFF2', (file) => {
    expect(readFileSync(new URL(file, folder)).subarray(0, 4).toString()).toBe('wOF2');
  });
});

describe('the font licences', () => {
  // [utest->req~fonts-licence~2]
  it('are one text for each family, named after it', () => {
    const expected = Object.values(families)
      .map(({ name }) => `${name.toLowerCase().replaceAll(' ', '-')}.txt`)
      .toSorted();
    expect(readdirSync(licences).toSorted()).toEqual(expected);
    expect(
      Object.keys(families)
        .map((id) => `${id}.txt`)
        .toSorted(),
    ).toEqual(expected);
  });

  // [utest->req~fonts-licence~2]
  it.each(Object.keys(families))('give the terms for %s', (family) => {
    const text = readFileSync(new URL(`${family}.txt`, licences), 'utf8');
    expect(text).toContain('SIL OPEN FONT LICENSE Version 1.1');
    expect(text).toContain('Copyright');
  });
});
