import * as FileSystem from "expo-file-system";
import { Platform } from "react-native";

export interface VectorMapRegion {
  id: string;
  name: string;
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
}

export class OSMVectorService {
  private baseDir: string;

  constructor() {
    if (Platform.OS === "web") {
      throw new Error("Vector maps are not supported on Web");
    }

    if (!FileSystem.documentDirectory) {
      throw new Error("FileSystem.documentDirectory unavailable");
    }

    this.baseDir = FileSystem.documentDirectory + "vector-maps/";
  }

  /** Ensure directory exists */
  async initialize() {
    const dir = await FileSystem.getInfoAsync(this.baseDir);

    if (!dir.exists) {
      await FileSystem.makeDirectoryAsync(this.baseDir, { intermediates: true });
      console.log("📁 Vector maps directory created");
    } else {
      console.log("📁 Vector maps directory exists");
    }
  }

  /** Build Overpass query */
  private buildOverpass(bounds: VectorMapRegion["bounds"]) {
    const { north, south, east, west } = bounds;
    return `
      [out:xml][timeout:45];
      (
        way["highway"~"primary|secondary|tertiary|unclassified"](${south},${west},${north},${east});
        node["place"~"city|town|village|hamlet"](${south},${west},${north},${east});
        way["waterway"~"river|stream"](${south},${west},${north},${east});
        way["natural"="water"](${south},${west},${north},${east});
        way["landuse"~"forest|farmland|meadow"](${south},${west},${north},${east});
      );
      out body;
      >;
      out skel qt;
    `.replace(/\s+/g, " ");
  }

  /** Download OSM vector region */
  async download(region: VectorMapRegion, onProgress: (p: number) => void) {
    await this.initialize();

    const fileUri = this.baseDir + region.id + ".osm";
    const query = this.buildOverpass(region.bounds);
    const url =
      "https://overpass-api.de/api/interpreter?data=" +
      encodeURIComponent(query);

    console.log("📥 Downloading:", region.name);

    onProgress(5);

    const result = await FileSystem.downloadAsync(url, fileUri, {
      md5: false,
    });

    if (result.status !== 200) {
      throw new Error("Overpass returned error: " + result.status);
    }

    onProgress(100);
    console.log("✅ Vector downloaded:", fileUri);

    return fileUri;
  }

  /** Check if file exists */
  async exists(regionId: string) {
    const uri = this.baseDir + regionId + ".osm";
    const info = await FileSystem.getInfoAsync(uri);
    return info.exists;
  }

  async delete(regionId: string) {
    const uri = this.baseDir + regionId + ".osm";
    await FileSystem.deleteAsync(uri, { idempotent: true });
    console.log("🗑️ Deleted:", regionId);
  }

  async read(regionId: string) {
    const uri = this.baseDir + regionId + ".osm";
    return await FileSystem.readAsStringAsync(uri);
  }
}
