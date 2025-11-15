// components/DownloadProgress.tsx
import React from 'react';
import { View, Text, StyleSheet, Modal } from 'react-native';
import { DownloadProgress } from '../services/OfflineTileService';

interface DownloadProgressProps {
  visible: boolean;
  regionName: string;
  progress: DownloadProgress | null;
  onCancel?: () => void;
}

export const DownloadProgressModal: React.FC<DownloadProgressProps> = ({
  visible,
  regionName,
  progress,
  onCancel
}) => {
  if (!progress) return null;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Загрузка карты</Text>
          <Text style={styles.regionName}>{regionName}</Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill,
                  { width: `${progress.percentage}%` }
                ]} 
              />
            </View>
            <Text style={styles.percentage}>{progress.percentage}%</Text>
          </View>

          <View style={styles.stats}>
            <Text style={styles.statText}>
              Загружено: {progress.downloaded} / {progress.total}
            </Text>
            <Text style={styles.statText}>
              Батч: {progress.currentBatch} / {progress.totalBatches}
            </Text>
            {progress.failed > 0 && (
              <Text style={styles.failedText}>
                Ошибок: {progress.failed}
              </Text>
            )}
          </View>

          <Text style={styles.hint}>
            Не закрывайте приложение во время загрузки...
          </Text>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    width: '80%',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  regionName: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  progressContainer: {
    width: '100%',
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  percentage: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  stats: {
    width: '100%',
    marginBottom: 16,
  },
  statText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  failedText: {
    fontSize: 12,
    color: '#f44336',
  },
  hint: {
    fontSize: 11,
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
  },
});