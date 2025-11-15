import { Platform } from "react-native";
import { OSMVectorService } from "./OSMVectorService";

let instance: OSMVectorService | null = null;

export function getOSMService(): OSMVectorService {
  if (Platform.OS === "web") {
    throw new Error("OSM vector maps not supported on web");
  }

  if (!instance) {
    instance = new OSMVectorService();
  }

  return instance;
}
