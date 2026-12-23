/**
 * Each sheet's lazy import, which the page hands to the shell.
 *
 * @remarks
 * Lazy imports only, because a static one would put that sheet in the first
 * script every visitor downloads; lint enforces it.
 *
 * @packageDocumentation
 */
import type { SheetRegistry } from '../core/contract.ts';

/**
 * The loaders for the sheets that have a module.
 *
 * @remarks
 * Empty until the placeholder sheets exist.
 */
export const sheetRegistry: SheetRegistry = {};
