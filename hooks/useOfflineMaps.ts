// hooks/useOfflineMaps.ts
import { useState, useCallback } from "react";
import { OfflineTileService, TileRegion, DownloadProgress } from "../services/OfflineTileService";

// Создаем экземпляр сервиса
const tileService = new OfflineTileService();

export const useOfflineMaps = () => {
  const [regions, setRegions] = useState<TileRegion[]>([
    { 
      id: "moscow", 
      name: "Московская область", 
      bounds: { north: 56, south: 55, west: 36, east: 38.5 }, 
      minZoom: 10, 
      maxZoom: 16, 
      sizeMB: 10 
    },
    { 
      id: "leningrad", 
      name: "Ленинградская область", 
      bounds: { north: 60.5, south: 59, west: 29, east: 34 }, 
      minZoom: 10, 
      maxZoom: 16, 
      sizeMB: 8 
    },
    // Центральный федеральный округ
    { 
      id: "tula", 
      name: "Тульская область", 
      bounds: { north: 54.5, south: 53.5, west: 36.5, east: 38.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 6 
    },
    { 
      id: "kaluga", 
      name: "Калужская область", 
      bounds: { north: 55.3, south: 53.5, west: 35, east: 37.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 5 
    },
    { 
      id: "ryazan", 
      name: "Рязанская область", 
      bounds: { north: 55.5, south: 53.5, west: 38.5, east: 41.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 7 
    },
    { 
      id: "vladimir", 
      name: "Владимирская область", 
      bounds: { north: 56.5, south: 55, west: 38.5, east: 42 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 6 
    },
    { 
      id: "yaroslavl", 
      name: "Ярославская область", 
      bounds: { north: 58.5, south: 56.5, west: 38, east: 41 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 7 
    },
    { 
      id: "tver", 
      name: "Тверская область", 
      bounds: { north: 58.5, south: 55.5, west: 31, east: 38 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 12 
    },
    { 
      id: "smolensk", 
      name: "Смоленская область", 
      bounds: { north: 56, south: 53.5, west: 31, east: 35.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 6 
    },
    { 
      id: "bryansk", 
      name: "Брянская область", 
      bounds: { north: 54, south: 52, west: 31.5, east: 35.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 7 
    },
    { 
      id: "kursk", 
      name: "Курская область", 
      bounds: { north: 52.5, south: 51, west: 34, east: 38 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 6 
    },
    { 
      id: "belgorod", 
      name: "Белгородская область", 
      bounds: { north: 51.5, south: 50, west: 35.5, east: 38.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 5 
    },
    { 
      id: "voronezh", 
      name: "Воронежская область", 
      bounds: { north: 52, south: 50, west: 38, east: 43 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 9 
    },
    { 
      id: "lipetsk", 
      name: "Липецкая область", 
      bounds: { north: 53.5, south: 52, west: 37.5, east: 40.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 5 
    },
    { 
      id: "tambov", 
      name: "Тамбовская область", 
      bounds: { north: 53.5, south: 51.5, west: 40, east: 43 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 7 
    },
    { 
      id: "orenburg", 
      name: "Оренбургская область", 
      bounds: { north: 54, south: 50.5, west: 50, east: 61 }, 
      minZoom: 9, 
      maxZoom: 14, 
      sizeMB: 18 
    },
    // Южный федеральный округ
    { 
      id: "krasnodar", 
      name: "Краснодарский край", 
      bounds: { north: 46.5, south: 44, west: 37, east: 41.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 15 
    },
    { 
      id: "rostov", 
      name: "Ростовская область", 
      bounds: { north: 49.5, south: 46, west: 38, east: 44 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 12 
    },
    { 
      id: "volgograd", 
      name: "Волгоградская область", 
      bounds: { north: 51, south: 47.5, west: 41, east: 47.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 14 
    },
    { 
      id: "astrakhan", 
      name: "Астраханская область", 
      bounds: { north: 48.5, south: 45.5, west: 45.5, east: 49.5 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 10 
    },
    { 
      id: "sochi", 
      name: "Сочи", 
      bounds: { north: 44.2, south: 43.4, west: 39.6, east: 40.1 }, 
      minZoom: 11, 
      maxZoom: 16, 
      sizeMB: 3 
    },
    { 
      id: "crimea", 
      name: "Крым", 
      bounds: { north: 46.5, south: 44.3, west: 32.4, east: 36.8 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 10 
    },
    // Приволжский федеральный округ
    { 
      id: "nizhny-novgorod", 
      name: "Нижегородская область", 
      bounds: { north: 58, south: 54.5, west: 42, east: 48 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 13 
    },
    { 
      id: "samara", 
      name: "Самарская область", 
      bounds: { north: 54.5, south: 52, west: 48, east: 52 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 9 
    },
    { 
      id: "kazan", 
      name: "Татарстан", 
      bounds: { north: 56.5, south: 54, west: 47.5, east: 54 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 10 
    },
    { 
      id: "ufa", 
      name: "Башкортостан", 
      bounds: { north: 56.5, south: 52.5, west: 53, east: 60 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 16 
    },
    { 
      id: "saratov", 
      name: "Саратовская область", 
      bounds: { north: 52.5, south: 50, west: 45, east: 50 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 11 
    },
    { 
      id: "penza", 
      name: "Пензенская область", 
      bounds: { north: 53.5, south: 52.5, west: 42.5, east: 47 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 6 
    },
    { 
      id: "ulyanovsk", 
      name: "Ульяновская область", 
      bounds: { north: 55, south: 53, west: 46, east: 50 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 7 
    },
    // Уральский федеральный округ
    { 
      id: "ekaterinburg", 
      name: "Свердловская область", 
      bounds: { north: 59.5, south: 56, west: 57, east: 65 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 18 
    },
    { 
      id: "chelyabinsk", 
      name: "Челябинская область", 
      bounds: { north: 56.5, south: 52.5, west: 57, east: 63 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 15 
    },
    { 
      id: "perm", 
      name: "Пермский край", 
      bounds: { north: 61.5, south: 56, west: 53, east: 59 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 17 
    },
    { 
      id: "tyumen", 
      name: "Тюменская область", 
      bounds: { north: 59.5, south: 55.5, west: 65, east: 75 }, 
      minZoom: 9, 
      maxZoom: 14, 
      sizeMB: 20 
    },
    // Сибирский федеральный округ
    { 
      id: "novosibirsk", 
      name: "Новосибирская область", 
      bounds: { north: 57, south: 53.5, west: 75, east: 84 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 20 
    },
    { 
      id: "krasnoyarsk", 
      name: "Красноярский край", 
      bounds: { north: 69, south: 53, west: 84, east: 109 }, 
      minZoom: 9, 
      maxZoom: 14, 
      sizeMB: 35 
    },
    { 
      id: "irkutsk", 
      name: "Иркутская область", 
      bounds: { north: 64, south: 51.5, west: 96, east: 119 }, 
      minZoom: 9, 
      maxZoom: 14, 
      sizeMB: 28 
    },
    { 
      id: "omsk", 
      name: "Омская область", 
      bounds: { north: 58.5, south: 53.5, west: 70, east: 76 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 12 
    },
    { 
      id: "kemerovo", 
      name: "Кемеровская область", 
      bounds: { north: 56.5, south: 52.5, west: 84, east: 89 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 10 
    },
    { 
      id: "tomsk", 
      name: "Томская область", 
      bounds: { north: 59.5, south: 56, west: 75, east: 89 }, 
      minZoom: 10, 
      maxZoom: 15, 
      sizeMB: 15 
    },
    // Дальневосточный федеральный округ
    { 
      id: "khabarovsk", 
      name: "Хабаровский край", 
      bounds: { north: 62, south: 46, west: 129, east: 146 }, 
      minZoom: 8, 
      maxZoom: 13, 
      sizeMB: 40 
    },
    { 
      id: "vladivostok", 
      name: "Приморский край", 
      bounds: { north: 48.5, south: 42.5, west: 130, east: 139 }, 
      minZoom: 9, 
      maxZoom: 14, 
      sizeMB: 18 
    },
    { 
      id: "yakutsk", 
      name: "Якутия", 
      bounds: { north: 75, south: 55, west: 105, east: 162 }, 
      minZoom: 7, 
      maxZoom: 12, 
      sizeMB: 60 
    },
    // Северо-Западный федеральный округ
    { 
      id: "spb-center", 
      name: "Санкт-Петербург центр", 
      bounds: { north: 60.1, south: 59.8, west: 30, east: 30.7 }, 
      minZoom: 12, 
      maxZoom: 18, 
      sizeMB: 5 
    },
    { 
      id: "moscow-center", 
      name: "Москва центр", 
      bounds: { north: 55.9, south: 55.6, west: 37.3, east: 37.9 }, 
      minZoom: 12, 
      maxZoom: 18, 
      sizeMB: 4 
    },
    { 
      id: "karelia", 
      name: "Карелия", 
      bounds: { north: 66.5, south: 60.5, west: 30, east: 37 }, 
      minZoom: 9, 
      maxZoom: 14, 
      sizeMB: 25 
    },
    { 
      id: "murmansk", 
      name: "Мурманская область", 
      bounds: { north: 69.5, south: 66, west: 28.5, east: 41 }, 
      minZoom: 9, 
      maxZoom: 14, 
      sizeMB: 20 
    }
  ]);

  const [downloadingRegion, setDownloadingRegion] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState<DownloadProgress | null>(null);

  // Группировка регионов по федеральным округам
  const regionCategories = {
    central: ["moscow", "tula", "kaluga", "ryazan", "vladimir", "yaroslavl", "tver", "smolensk", "bryansk", "kursk", "belgorod", "voronezh", "lipetsk", "tambov", "orenburg"],
    southern: ["krasnodar", "rostov", "volgograd", "astrakhan", "sochi", "crimea"],
    volga: ["nizhny-novgorod", "samara", "kazan", "ufa", "saratov", "penza", "ulyanovsk"],
    ural: ["ekaterinburg", "chelyabinsk", "perm", "tyumen"],
    siberian: ["novosibirsk", "krasnoyarsk", "irkutsk", "omsk", "kemerovo", "tomsk"],
    farEast: ["khabarovsk", "vladivostok", "yakutsk"],
    northwest: ["leningrad", "spb-center", "karelia", "murmansk"],
    cities: ["moscow-center", "moscow-test"]
  };

  const getRegionsByCategory = useCallback((category: keyof typeof regionCategories) => {
    return regions.filter(region => regionCategories[category].includes(region.id));
  }, [regions]);

  const downloadMap = useCallback(async (regionId: string) => {
    const region = regions.find(r => r.id === regionId);
    if (!region) {
      throw new Error(`Region not found: ${regionId}`);
    }

    setDownloadingRegion(regionId);
    setDownloadProgress({
      downloaded: 0,
      total: 0,
      failed: 0,
      percentage: 0,
      currentBatch: 0,
      totalBatches: 0
    });

    try {
      await tileService.downloadRegion(region, (progress: DownloadProgress) => {
        setDownloadProgress(progress);
        console.log(`📊 Progress: ${progress.percentage}% (${progress.downloaded}/${progress.total})`);
      });
    } finally {
      setDownloadingRegion(null);
      setDownloadProgress(null);
    }
  }, [regions]);

  const deleteMap = useCallback(async (regionId: string) => {
    try {
      await tileService.delete(regionId);
      console.log(`✅ Successfully deleted region: ${regionId}`);
    } catch (error) {
      console.error(`❌ Failed to delete region ${regionId}:`, error);
      throw error;
    }
  }, []);

  const isDownloaded = useCallback(async (regionId: string): Promise<boolean> => {
    try {
      const exists = await tileService.exists(regionId);
      console.log(`🔍 Check if region ${regionId} exists: ${exists}`);
      return exists;
    } catch (error) {
      console.error(`❌ Error checking region ${regionId}:`, error);
      return false;
    }
  }, []);

  const getDownloadedRegions = useCallback(async (): Promise<string[]> => {
    const downloaded: string[] = [];
    for (const region of regions) {
      if (await isDownloaded(region.id)) {
        downloaded.push(region.id);
      }
    }
    return downloaded;
  }, [regions, isDownloaded]);

  // Скачать несколько регионов сразу
  const downloadMultipleRegions = useCallback(async (regionIds: string[]) => {
    for (const regionId of regionIds) {
      if (!await isDownloaded(regionId)) {
        await downloadMap(regionId);
      }
    }
  }, [downloadMap, isDownloaded]);

  // Получить общий размер скачанных регионов
  const getTotalDownloadedSize = useCallback(async (): Promise<number> => {
    const downloaded = await getDownloadedRegions();
    let totalSize = 0;
    
    for (const regionId of downloaded) {
      const region = regions.find(r => r.id === regionId);
      if (region?.sizeMB) {
        totalSize += region.sizeMB;
      }
    }
    
    return totalSize;
  }, [regions, getDownloadedRegions]);

  return {
    regions,
    regionCategories,
    downloadingRegion,
    downloadProgress,
    downloadMap,
    deleteMap,
    isDownloaded,
    getDownloadedRegions,
    getRegionsByCategory,
    downloadMultipleRegions,
    getTotalDownloadedSize,
    tileService
  };
};