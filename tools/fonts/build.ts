// Fetches the font sources at a pinned commit of google/fonts, checks each one,
// and writes the WOFF2 files and licence texts the site ships. Their results are
// committed and the sources are not (src/tokens/fonts/SPEC.md).
// Usage: pnpm fonts
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import wawoff2 from 'wawoff2';

const COMMIT = 'd50d12f162efc7bde4ce60f64b03949c56c9f317';
const SOURCE = `https://raw.githubusercontent.com/google/fonts/${COMMIT}/ofl`;
const rootDirectory = join(dirname(fileURLToPath(import.meta.url)), '../..');
const fontDirectory = join(rootDirectory, 'src/tokens/fonts/files');
const licenceDirectory = join(rootDirectory, 'public/licences/fonts');

// Basic Latin, Latin-1 Supplement and general punctuation.
const ranges = [
  [0x00_00, 0x00_ff],
  [0x20_00, 0x20_6f],
] as const;
const keptText = ranges
  .flatMap(([first, last]) =>
    Array.from({ length: last - first + 1 }, (_unused, index) =>
      String.fromCodePoint(first + index),
    ),
  )
  .join('');

interface Download {
  readonly file: string;
  readonly sha256: string;
}

interface Output {
  readonly source: Download;
  readonly name: string;
  /**
   * How to cut the file: the axis values to keep. Left out, the file is only
   * compressed, because its family declares a Reserved Font Name.
   */
  readonly cut?: Readonly<Record<string, number | { readonly min: number; readonly max: number }>>;
}

interface Family {
  readonly folder: string;
  /** The name of its licence file. */
  readonly licenceName: string;
  readonly licence: Download;
  readonly outputs: readonly Output[];
}

// The two IM Fell families carry the same licence text.
const imFellLicence = {
  file: 'OFL.txt',
  sha256: '2a3ca501fc4d5efcad9798531e3e06962b1e20c60e464f6cbd6c17630112c773',
};

const families: readonly Family[] = [
  {
    folder: 'archivo',
    licenceName: 'archivo',
    licence: {
      file: 'OFL.txt',
      sha256: '108b4e57c9c796d3d38d0428ca7ee39de47ad93187302718d9b2d8864b9b716b',
    },
    outputs: [
      {
        source: {
          file: 'Archivo[wdth,wght].ttf',
          sha256: '0e094a7d3c7c4c25cf1310c4b30014f1dae9332220b1c2c88f4fa996f0b05053',
        },
        name: 'archivo-600-800.woff2',
        cut: { wght: { min: 600, max: 800 }, wdth: 100 },
      },
    ],
  },
  {
    folder: 'jetbrainsmono',
    licenceName: 'jetbrains-mono',
    licence: {
      file: 'OFL.txt',
      sha256: 'b2fe5e8987594e9ffd1d2ca52a2f5d73eb8335243893c5d6254b5ad69269591d',
    },
    outputs: [
      {
        source: {
          file: 'JetBrainsMono[wght].ttf',
          sha256: '48715a42ec242c21e9f02692891e147d022299a52e48d5e413e1a942193ffeda',
        },
        name: 'jetbrains-mono-700.woff2',
        cut: { wght: 700 },
      },
    ],
  },
  {
    folder: 'imfellenglish',
    licenceName: 'im-fell-english',
    licence: imFellLicence,
    outputs: [
      {
        source: {
          file: 'IMFeENrm28P.ttf',
          sha256: 'fe9705bbde51af802719246d4608d08d37bde956ab99d9a590da996a5221a24c',
        },
        name: 'im-fell-english-400.woff2',
      },
      {
        source: {
          file: 'IMFeENit28P.ttf',
          sha256: '47cd75dce54b1f2e0831359d22d5e688f519d68ae45706b664fd310fd0e3ccf7',
        },
        name: 'im-fell-english-400-italic.woff2',
      },
    ],
  },
  {
    folder: 'imfellenglishsc',
    licenceName: 'im-fell-english-sc',
    licence: imFellLicence,
    outputs: [
      {
        source: {
          file: 'IMFeENsc28P.ttf',
          sha256: '102324fb5434bb5da7963533426b0ad44c85bbc9e7755067535c9d11464a176b',
        },
        name: 'im-fell-english-sc-400.woff2',
      },
    ],
  },
  {
    folder: 'goudybookletter1911',
    licenceName: 'goudy-bookletter-1911',
    licence: {
      file: 'OFL.txt',
      sha256: '58bdc69f4c6177125c6e7cdbc78f710f5f9952f11bba7bd5b17bd7ef169d731f',
    },
    outputs: [
      {
        source: {
          file: 'GoudyBookletter1911.ttf',
          sha256: '62d219942d2e4a3a8473c116254966d308820ae1729e2fac3730e66c073a5548',
        },
        name: 'goudy-bookletter-1911-400.woff2',
        cut: {},
      },
    ],
  },
  {
    folder: 'sourcesans3',
    licenceName: 'source-sans-3',
    licence: {
      file: 'OFL.txt',
      sha256: '09746787287a289323b0ec3cff4d1a4a801331b82b7207c1e186f5d26619a392',
    },
    outputs: [
      {
        source: {
          file: 'SourceSans3[wght].ttf',
          sha256: '042fe2cc0b933e328410d7acbd0aa6a1873dca5aef81875f4bc214b08825c7b9',
        },
        name: 'source-sans-3-200-900.woff2',
      },
    ],
  },
];

async function download(folder: string, { file, sha256 }: Download): Promise<Buffer> {
  const response = await fetch(`${SOURCE}/${folder}/${encodeURIComponent(file)}`);
  if (!response.ok) {
    throw new Error(`Could not download ${folder}/${file}: ${String(response.status)}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  const actual = createHash('sha256').update(bytes).digest('hex');
  if (actual !== sha256) {
    throw new Error(`${folder}/${file} failed its checksum (expected ${sha256}, got ${actual})`);
  }
  return bytes;
}

mkdirSync(fontDirectory, { recursive: true });
mkdirSync(licenceDirectory, { recursive: true });
for (const family of families) {
  const licence = await download(family.folder, family.licence);
  const licenceText = licence.toString('utf8').replaceAll('\r\n', '\n');
  writeFileSync(join(licenceDirectory, `${family.licenceName}.txt`), licenceText);
  for (const { source, name, cut } of family.outputs) {
    const original = await download(family.folder, source);
    const woff2 =
      cut === undefined
        ? await wawoff2.compress(original)
        : await subsetFont(original, keptText, { targetFormat: 'woff2', variationAxes: cut });
    writeFileSync(join(fontDirectory, name), woff2);
    console.log(`${name}: ${String(woff2.byteLength)} bytes`);
  }
}
