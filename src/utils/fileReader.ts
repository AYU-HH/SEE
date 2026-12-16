/**
 * Platform-agnostic file reader for CSV import/export.
 * On web: uses FileReader API + blob download
 * On Capacitor Android/iOS: uses @capacitor/filesystem (Cache dir) + @capacitor/share
 */

import { Directory, Encoding } from '@capacitor/filesystem';

declare global {
  interface Window {
    Capacitor?: {
      isNativePlatform: () => boolean;
      getPlatform: () => string;
    };
  }
}

function isCapacitorNative(): boolean {
  return typeof window !== 'undefined' && window.Capacitor?.isNativePlatform() === true;
}

export async function readFileAsText(file: File): Promise<string> {
  // Web: use FileReader (standard)
  if (!isCapacitorNative()) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  // Capacitor (Android/iOS): use Filesystem plugin with Cache directory
  try {
    const { Filesystem } = await import('@capacitor/filesystem');
    const result = await Filesystem.readFile({
      path: file.name,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    return result.data as string;
  } catch {
    // Fallback to FileReader if Filesystem fails
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }
}

/**
 * For CSV import via file picker on Android.
 * Uses Capacitor Filesystem to read a file from a given path.
 */
export async function readFileFromPath(filePath: string): Promise<string> {
  if (!isCapacitorNative()) {
    throw new Error('readFileFromPath is only available on Capacitor platforms');
  }

  const { Filesystem } = await import('@capacitor/filesystem');
  const result = await Filesystem.readFile({
    path: filePath,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
  });
  return result.data as string;
}

/**
 * Write CSV export to file on Android (Cache directory + Share).
 * On web, falls back to downloadTextFile from csvExporter.
 */
export async function writeFileToCacheAndShare(
  fileName: string,
  content: string,
  mimeType = 'text/csv'
): Promise<void> {
  if (!isCapacitorNative()) {
    // Web fallback
    const { downloadTextFile } = await import('./csvExporter');
    downloadTextFile(fileName, content, mimeType);
    return;
  }

  try {
    const { Filesystem } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');

    // Write to Cache directory
    await Filesystem.writeFile({
      path: fileName,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
      recursive: true,
    });

    const fileUri = await Filesystem.getUri({
      path: fileName,
      directory: Directory.Cache,
    });

    await Share.share({
      title: 'Export CSV',
      text: 'Your expense data',
      url: fileUri.uri,
      dialogTitle: 'Save CSV to',
    });
  } catch {
    // Fallback to web download
    const { downloadTextFile } = await import('./csvExporter');
    downloadTextFile(fileName, content, mimeType);
  }
}