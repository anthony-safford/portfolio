// The parts of the two font tools that build.ts uses; neither ships types.
declare module 'subset-font' {
  export default function subsetFont(
    font: Buffer,
    text: string,
    options: {
      readonly targetFormat: 'woff2';
      readonly variationAxes: Readonly<
        Record<string, number | { readonly min: number; readonly max: number }>
      >;
    },
  ): Promise<Buffer>;
}

declare module 'wawoff2' {
  const wawoff2: { compress: (font: Buffer) => Promise<Uint8Array> };
  export default wawoff2;
}
