import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Pencil, Check, Trash2 } from 'lucide-react-native';

interface MapControlsProps {
  drawingMode: boolean;
  onToggleDrawing: () => void;
  onClearAll: () => void;
  hasShapes: boolean;
  currentPointsCount: number;
}

export const MapControls: React.FC<MapControlsProps> = ({
  drawingMode,
  onToggleDrawing,
  onClearAll,
  hasShapes,
  currentPointsCount
}) => {
  return (
    <View style={styles.controlsContainer}>
      <TouchableOpacity
        style={[
          styles.controlButton,
          drawingMode ? styles.drawingActive : styles.drawingInactive
        ]}
        onPress={onToggleDrawing}
      >
        {drawingMode ? (
          <Check size={24} color="white" />
        ) : (
          <Pencil size={24} color="white" />
        )}
      </TouchableOpacity>

      {hasShapes && (
        <TouchableOpacity
          style={[styles.controlButton, styles.clearButton]}
          onPress={onClearAll}
        >
          <Trash2 size={24} color="white" />
        </TouchableOpacity>
      )}

      {drawingMode && (
        <View style={styles.infoPanel}>
          <Text style={styles.infoText}>
            Точек: {currentPointsCount}
          </Text>
          <Text style={styles.infoText}>
            {currentPointsCount >= 3 ? 'Нажмите ✓ чтобы сохранить поле' : 'Кликайте по карте для создания точек'}
          </Text>
          {currentPointsCount < 3 && (
            <Text style={[styles.infoText, styles.warningText]}>
              Минимум 3 точки для создания поля
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  controlsContainer: {
    position: 'absolute',
    top: 60,
    right: 16,
    alignItems: 'flex-end',
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  drawingActive: {
    backgroundColor: '#10b981',
  },
  drawingInactive: {
    backgroundColor: '#3b82f6',
  },
  clearButton: {
    backgroundColor: '#ef4444',
  },
  infoPanel: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    minWidth: 200,
  },
  infoText: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 4,
  },
  warningText: {
    color: '#ef4444',
    fontWeight: '600',
  },
});