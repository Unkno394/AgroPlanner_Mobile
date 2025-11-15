// OfflineMapModal.tsx
import React, { useState, useEffect } from "react";
import { Modal, View, Text, TouchableOpacity, ScrollView, StyleSheet, StatusBar, Platform } from "react-native";
import { Download, X, CheckCircle, Trash2 } from "lucide-react-native";
import { useOfflineMaps } from "../hooks/useOfflineMaps";
import { DownloadProgress } from "../services/OfflineTileService";

interface OfflineMapModalProps {
  visible: boolean;
  onClose: () => void;
}

// Цвета темы
const COLORS = {
  // Темная тема (по умолчанию)
  dark: {
    primary: '#172B3E',
    secondary: '#0F1F2E',
    background: '#0A1625',
    card: '#172B3E',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
    border: '#1E3A5C',
    inputBackground: '#1A2D42',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6'
  },
  // Светлая тема (для будущего использования)
  light: {
    primary: '#3B82F6',
    secondary: '#F8FAFC',
    background: '#FFFFFF',
    card: '#F1F5F9',
    text: '#1E293B',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    inputBackground: '#F8FAFC',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6'
  }
};

// Используем темную тему по умолчанию
const theme = COLORS.dark;

export const OfflineMapModal: React.FC<OfflineMapModalProps> = ({ visible, onClose }) => {
  const { 
    regions, 
    downloadingRegion, 
    downloadProgress, 
    downloadMap, 
    deleteMap, 
    isDownloaded,
    getDownloadedRegions 
  } = useOfflineMaps();
  
  const [downloadedRegions, setDownloadedRegions] = useState<Set<string>>(new Set());
  const [checkingDownload, setCheckingDownload] = useState(false);

  // Проверяем загруженные регионы при открытии модалки
  useEffect(() => {
    if (visible) {
      checkDownloadedRegions();
    }
  }, [visible]);

  const checkDownloadedRegions = async () => {
    setCheckingDownload(true);
    try {
      const downloaded = await getDownloadedRegions();
      setDownloadedRegions(new Set(downloaded));
    } catch (error) {
      console.error('Error checking downloaded regions:', error);
    } finally {
      setCheckingDownload(false);
    }
  };

  const handleDownload = async (regionId: string) => {
    try {
      await downloadMap(regionId);
      // После успешной загрузки обновляем список
      await checkDownloadedRegions();
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  const handleDelete = async (regionId: string) => {
    try {
      await deleteMap(regionId);
      // После удаления обновляем список
      setDownloadedRegions(prev => {
        const newSet = new Set(prev);
        newSet.delete(regionId);
        return newSet;
      });
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const getProgressForRegion = (regionId: string) => {
    if (downloadingRegion === regionId && downloadProgress) {
      return downloadProgress;
    }
    return null;
  };

  const renderProgress = (progress: DownloadProgress | null) => {
    if (!progress) return null;

    return (
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { backgroundColor: theme.border }]}>
          <View 
            style={[
              styles.progressFill,
              { width: `${progress.percentage}%`, backgroundColor: theme.success }
            ]} 
          />
        </View>
        <Text style={[styles.progressText, { color: theme.textSecondary }]}>
          {progress.percentage}% ({progress.downloaded}/{progress.total})
        </Text>
        {progress.failed > 0 && (
          <Text style={[styles.failedText, { color: theme.error }]}>Ошибок: {progress.failed}</Text>
        )}
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <StatusBar backgroundColor={theme.primary} barStyle="light-content" />
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.header, { 
          backgroundColor: theme.primary, 
          borderBottomColor: theme.border 
        }]}>
          <View style={styles.headerContent}>
            <Text style={[styles.title, { color: theme.text }]}>Офлайн карты</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={theme.text} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView 
          style={[styles.content, { backgroundColor: theme.background }]}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.subtitleContainer}>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              Скачайте карты для использования без интернета
            </Text>
          </View>

          {regions.map(region => {
            const isDownloading = downloadingRegion === region.id;
            const isDownloaded = downloadedRegions.has(region.id);
            const progress = getProgressForRegion(region.id);

            return (
              <View key={region.id} style={[
                styles.regionCard,
                { 
                  backgroundColor: theme.card, 
                  borderColor: theme.border 
                },
                isDownloading && [
                  styles.downloadingCard,
                  { borderColor: theme.info, backgroundColor: theme.inputBackground }
                ]
              ]}>
                <View style={styles.regionInfo}>
                  <Text style={[styles.regionName, { color: theme.text }]}>{region.name}</Text>
                  <Text style={[styles.regionSize, { color: theme.textSecondary }]}>
                    {region.sizeMB} MB • Zoom: {region.minZoom}-{region.maxZoom}
                  </Text>
                  
                  {isDownloading && progress && renderProgress(progress)}
                  
                  {isDownloaded && !isDownloading && (
                    <View style={styles.downloadedBadge}>
                      <CheckCircle size={16} color={theme.success} />
                      <Text style={[styles.downloadedText, { color: theme.success }]}>Загружено</Text>
                    </View>
                  )}
                </View>

                <View style={styles.actions}>
                  {isDownloaded && !isDownloading ? (
                    <TouchableOpacity 
                      onPress={() => handleDelete(region.id)}
                      style={[styles.actionButton, { backgroundColor: theme.error + '20' }]}
                    >
                      <Trash2 size={20} color={theme.error} />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity 
                      onPress={() => handleDownload(region.id)}
                      disabled={!!downloadingRegion}
                      style={[
                        styles.actionButton,
                        { backgroundColor: theme.info + '20' },
                        (!!downloadingRegion && !isDownloading) && styles.disabledButton
                      ]}
                    >
                      {isDownloading ? (
                        <View style={[styles.downloadingIndicator, { backgroundColor: theme.info }]}>
                          <Text style={styles.downloadingText}>
                            {progress?.percentage || 0}%
                          </Text>
                        </View>
                      ) : (
                        <Download size={20} color={theme.info} />
                      )}
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            );
          })}

          {checkingDownload && (
            <View style={styles.checkingContainer}>
              <Text style={[styles.checkingText, { color: theme.textSecondary }]}>
                Проверка загруженных карт...
              </Text>
            </View>
          )}

          <View style={[styles.footer, { backgroundColor: theme.inputBackground }]}>
            <Text style={[styles.footerText, { color: theme.textSecondary }]}>
              • Карты загружаются с OpenStreetMap{"\n"}
              • Для работы офлайн нужны все зум-уровни{"\n"}
              • Можно скачать несколько регионов
            </Text>
          </View>
          
          {/* Добавляем отступ снизу для системной навигации */}
          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 60 : StatusBar.currentHeight,
  },
  header: { 
    paddingTop: Platform.OS === 'ios' ? 0 : 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerContent: {
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    paddingHorizontal: 20,
  },
  title: { 
    fontSize: 20, 
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  closeButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  content: { 
    flex: 1, 
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  subtitleContainer: {
    marginVertical: 16,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  regionCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  downloadingCard: {
    borderWidth: 2,
    shadowColor: theme.info,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  regionInfo: {
    flex: 1,
    marginRight: 12,
  },
  regionName: { 
    fontSize: 16, 
    fontWeight: '600',
    marginBottom: 4,
  },
  regionSize: {
    fontSize: 12,
    marginBottom: 8,
  },
  progressContainer: {
    marginTop: 8,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 11,
  },
  failedText: {
    fontSize: 11,
  },
  downloadedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  downloadedText: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '500',
  },
  actions: {
    flexShrink: 0,
  },
  actionButton: {
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  downloadingIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    minWidth: 50,
    alignItems: 'center',
  },
  downloadingText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  checkingContainer: {
    paddingVertical: 16,
  },
  checkingText: {
    textAlign: 'center',
    fontStyle: 'italic',
    fontSize: 14,
  },
  footer: {
    marginTop: 24,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  footerText: {
    fontSize: 12,
    lineHeight: 18,
  },
  bottomSpacer: {
    height: Platform.OS === 'ios' ? 30 : 20,
  },
});