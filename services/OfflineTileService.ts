// services/OfflineTileService.ts
import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from "react-native";

export interface TileRegion {
  id: string;
  name: string;
  bounds: { north: number; south: number; east: number; west: number };
  minZoom: number;
  maxZoom: number;
  sizeMB?: number;
}

export interface DownloadProgress {
  downloaded: number;
  total: number;
  failed: number;
  percentage: number;
  currentBatch: number;
  totalBatches: number;
}

export class OfflineTileService {
  baseDir: string;
  private isDownloading: boolean = false;
  private currentDownloadRegion: string | null = null;

  constructor() {
    if (Platform.OS === "web") throw new Error("Offline tiles not supported on Web");
    this.baseDir = (FileSystem.documentDirectory || "") + "offline-maps/";
  }

  async initialize(): Promise<void> {
    const dir = await FileSystem.getInfoAsync(this.baseDir);
    if (!dir.exists) {
      console.log(`📁 Creating base directory: ${this.baseDir}`);
      await FileSystem.makeDirectoryAsync(this.baseDir, { intermediates: true });
    }
  }

  private lng2tile(lon: number, zoom: number): number {
    return Math.floor(((lon + 180) / 360) * Math.pow(2, zoom));
  }

  private lat2tile(lat: number, zoom: number): number {
    const rad = (lat * Math.PI) / 180;
    return Math.floor(
      ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, zoom)
    );
  }

  private async downloadWithTimeout(
    url: string, 
    fileUri: string, 
    timeout: number = 10000
  ): Promise<void> {
    return new Promise(async (resolve, reject) => {
      const timeoutId = setTimeout(() => {
        reject(new Error(`Timeout after ${timeout}ms`));
      }, timeout);

      try {
        const result = await FileSystem.downloadAsync(url, fileUri);
        clearTimeout(timeoutId);
        
        if (result.status !== 200) {
          reject(new Error(`HTTP ${result.status}`));
          return;
        }
        
        resolve();
      } catch (error) {
        clearTimeout(timeoutId);
        reject(error);
      }
    });
  }

  private async tryAlternativeSource(
    tile: { z: number; x: number; y: number; fileUri: string }, 
    attempt: number
  ): Promise<boolean> {
    const alternatives = [
      `https://a.tile.openstreetmap.org/${tile.z}/${tile.x}/${tile.y}.png`,
      `https://b.tile.openstreetmap.org/${tile.z}/${tile.x}/${tile.y}.png`,
      `https://c.tile.openstreetmap.org/${tile.z}/${tile.x}/${tile.y}.png`,
    ];

    for (let i = 0; i < alternatives.length; i++) {
      try {
        console.log(`🔄 Attempt ${attempt}.${i + 1}: Trying alternative source`);
        await this.downloadWithTimeout(alternatives[i], tile.fileUri, 8000);
        
        const fileInfo = await FileSystem.getInfoAsync(tile.fileUri);
        if (fileInfo.exists && fileInfo.size > 1000) {
          console.log(`✅ Alternative source succeeded`);
          return true;
        }
      } catch (err) {
        // Продолжаем пробовать следующие альтернативы
      }
    }
    return false;
  }

  async calculateRegionSize(region: TileRegion): Promise<{ tileCount: number; estimatedSizeMB: number }> {
    let tileCount = 0;

    for (let z = region.minZoom; z <= region.maxZoom; z++) {
      const xStart = this.lng2tile(region.bounds.west, z);
      const xEnd = this.lng2tile(region.bounds.east, z);
      const yStart = this.lat2tile(region.bounds.north, z);
      const yEnd = this.lat2tile(region.bounds.south, z);

      tileCount += (xEnd - xStart + 1) * (yEnd - yStart + 1);
    }

    // Средний размер тайла OSM ~7KB
    const estimatedSizeMB = Math.round((tileCount * 7) / 1024);
    
    return { tileCount, estimatedSizeMB };
  }

 async downloadRegion(
  region: TileRegion, 
  onProgress: (progress: DownloadProgress) => void
): Promise<void> {
  if (this.isDownloading) {
    throw new Error('Another download is already in progress');
  }

  this.isDownloading = true;
  this.currentDownloadRegion = region.id;

  try {
    console.log(`📥 Starting download: ${region.name}`);
    await this.initialize();

    // Рассчитываем размер региона
    const { tileCount, estimatedSizeMB } = await this.calculateRegionSize(region);
    console.log(`🔹 Region stats: ${tileCount} tiles, ~${estimatedSizeMB} MB`);

    // Ограничиваем для демонстрации
    const MAX_TILES = 500;
    const shouldLimit = tileCount > MAX_TILES;
    const targetTileCount = shouldLimit ? MAX_TILES : tileCount;

    console.log(`🔹 Downloading ${targetTileCount} tiles${shouldLimit ? ' (limited)' : ''}`);

    // Собираем тайлы для загрузки
    const tiles: { z: number; x: number; y: number; url: string; fileUri: string }[] = [];
    let collected = 0;

    for (let z = region.minZoom; z <= region.maxZoom && collected < targetTileCount; z++) {
      const xStart = this.lng2tile(region.bounds.west, z);
      const xEnd = this.lng2tile(region.bounds.east, z);
      const yStart = this.lat2tile(region.bounds.north, z);
      const yEnd = this.lat2tile(region.bounds.south, z);

      for (let x = xStart; x <= xEnd && collected < targetTileCount; x++) {
        for (let y = yStart; y <= yEnd && collected < targetTileCount; y++) {
          const url = `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
          const dir = `${this.baseDir}${region.id}/${z}/${x}/`;
          const fileUri = `${dir}${y}.png`;
          tiles.push({ z, x, y, url, fileUri });
          collected++;
        }
      }
    }

    let downloaded = 0;
    let failed = 0;
    const BATCH_SIZE = 8;
    const totalBatches = Math.ceil(tiles.length / BATCH_SIZE);

    console.log(`🔹 Starting download with ${totalBatches} batches`);

    for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
      const batchStart = batchIndex * BATCH_SIZE;
      const batchEnd = Math.min(batchStart + BATCH_SIZE, tiles.length);
      const batch = tiles.slice(batchStart, batchEnd);

      const batchPromises = batch.map(async (tile, tileIndex) => {
        const globalIndex = batchStart + tileIndex + 1;

        try {
          // Создаем директорию если нужно
          const dirPath = tile.fileUri.substring(0, tile.fileUri.lastIndexOf("/"));
          const dirInfo = await FileSystem.getInfoAsync(dirPath);
          if (!dirInfo.exists) {
            await FileSystem.makeDirectoryAsync(dirPath, { intermediates: true });
          }

          // Загружаем тайл
          await this.downloadWithTimeout(tile.url, tile.fileUri, 12000);

          // Проверяем результат
          const fileInfo = await FileSystem.getInfoAsync(tile.fileUri);
          if (fileInfo.exists && fileInfo.size > 1000) {
            downloaded++;
            return true;
          } else {
            throw new Error('File too small or missing');
          }
        } catch (error) {
          // Пробуем альтернативные источники
          const altSuccess = await this.tryAlternativeSource(tile, globalIndex);
          if (altSuccess) {
            downloaded++;
            return true;
          } else {
            failed++;
            return false;
          }
        }
      });

      const batchResults = await Promise.all(batchPromises);
      const batchSuccessCount = batchResults.filter(Boolean).length;

      // Обновляем прогресс
      const progress: DownloadProgress = {
        downloaded,
        total: tiles.length,
        failed,
        percentage: Math.round((downloaded / tiles.length) * 100),
        currentBatch: batchIndex + 1,
        totalBatches
      };

      onProgress(progress);

      // ИСПРАВЛЕННОЕ ЛОГИРОВАНИЕ - используем progress.percentage вместо [object Object]
      console.log(
        `📊 Batch ${batchIndex + 1}/${totalBatches}: ` +
        `${batchSuccessCount}/${BATCH_SIZE} tiles, ` +
        `Total: ${downloaded}✅ ${failed}❌ (${progress.percentage}%)`
      );

      // Пауза между батчами
      if (batchIndex < totalBatches - 1) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    }

    console.log(`🎉 Download completed: ${region.name}`);
    console.log(`📊 Final: ${downloaded}✅ ${failed}❌ out of ${tiles.length} tiles`);

    // Сохраняем метаданные региона
    await this.saveRegionMetadata(region, {
      downloadedTiles: downloaded,
      failedTiles: failed,
      totalTiles: tiles.length,
      downloadedAt: new Date().toISOString(),
      estimatedSizeMB
    });

  } catch (error) {
    console.error('❌ Download failed:', error);
    throw error;
  } finally {
    this.isDownloading = false;
    this.currentDownloadRegion = null;
  }
}
  private async saveRegionMetadata(
    region: TileRegion, 
    stats: { 
      downloadedTiles: number; 
      failedTiles: number; 
      totalTiles: number;
      downloadedAt: string;
      estimatedSizeMB: number;
    }
  ): Promise<void> {
    const metadata = {
      ...region,
      ...stats,
      version: '1.0'
    };

    const metadataPath = `${this.baseDir}${region.id}/metadata.json`;
    await FileSystem.writeAsStringAsync(metadataPath, JSON.stringify(metadata, null, 2));
  }

  async getRegionMetadata(regionId: string): Promise<any> {
    const metadataPath = `${this.baseDir}${regionId}/metadata.json`;
    try {
      const metadata = await FileSystem.readAsStringAsync(metadataPath);
      return JSON.parse(metadata);
    } catch {
      return null;
    }
  }

  async exists(regionId: string): Promise<boolean> {
    const dir = `${this.baseDir}${regionId}`;
    const info = await FileSystem.getInfoAsync(dir);
    return info.exists;
  }

  async delete(regionId: string): Promise<void> {
    if (this.currentDownloadRegion === regionId) {
      throw new Error('Cannot delete region while it is being downloaded');
    }

    const dir = `${this.baseDir}${regionId}`;
    const info = await FileSystem.getInfoAsync(dir);
    
    if (info.exists) {
      await FileSystem.deleteAsync(dir, { idempotent: true });
      console.log(`🗑️ Deleted region: ${regionId}`);
    }
  }

  async listDownloadedRegions(): Promise<string[]> {
    await this.initialize();
    
    try {
      const items = await FileSystem.readDirectoryAsync(this.baseDir);
      const regions: string[] = [];

      for (const item of items) {
        const itemPath = `${this.baseDir}${item}`;
        const info = await FileSystem.getInfoAsync(itemPath);
        
        if (info.exists && info.isDirectory) {
          // Проверяем есть ли метаданные
          const metadata = await this.getRegionMetadata(item);
          if (metadata) {
            regions.push(item);
          }
        }
      }

      return regions;
    } catch (error) {
      console.error('Error listing regions:', error);
      return [];
    }
  }

  getTilePath(regionId: string, z: number, x: number, y: number): string {
    return `${this.baseDir}${regionId}/${z}/${x}/${y}.png`;
  }

  isDownloadInProgress(): boolean {
    return this.isDownloading;
  }

  getCurrentDownloadRegion(): string | null {
    return this.currentDownloadRegion;
  }
}