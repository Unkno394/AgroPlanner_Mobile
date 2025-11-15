// components/BottomSheet.tsx

import React, { useRef, useState, ReactNode, useEffect } from 'react';
import { View, Animated, Dimensions, StyleSheet, PanResponder, TouchableOpacity, Easing } from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const COLLAPSED_HEIGHT = SCREEN_HEIGHT * 0.15; // 15% экрана
const EXPANDED_HEIGHT = SCREEN_HEIGHT * 0.8;   // 80% экрана

type BottomSheetProps = {
  children: ReactNode;
  onExpand?: () => void;
  onCollapse?: () => void;
  isVisible?: boolean;
  expanded?: boolean;
  onExpandToggle?: () => void;
};

export const BottomSheet: React.FC<BottomSheetProps> = ({ 
  children, 
  onExpand, 
  onCollapse,
  isVisible = true,
  expanded = false,
  onExpandToggle 
}) => {
  const [internalExpanded, setInternalExpanded] = useState(expanded);
  const animatedHeight = useRef(new Animated.Value(expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT)).current;

  // Синхронизация с внешним состоянием
  useEffect(() => {
    setInternalExpanded(expanded);
    animateTo(expanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT);
  }, [expanded]);

  // Плавная анимация
  const animateTo = (toValue: number, callback?: () => void) => {
    Animated.timing(animatedHeight, {
      toValue,
      duration: 300,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(callback);
  };

  // Переключение между свернутым и развернутым состоянием
  const toggleExpand = () => {
    const nextExpanded = !internalExpanded;
    setInternalExpanded(nextExpanded);
    onExpandToggle?.();
    animateTo(nextExpanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT, () => {
      if (nextExpanded && onExpand) onExpand();
      if (!nextExpanded && onCollapse) onCollapse();
    });
  };

  // Drag gesture - улучшенная логика
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        // Плавное перемещение с учетом текущего состояния
        const currentBaseHeight = internalExpanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT;
        let newHeight = currentBaseHeight - gestureState.dy;
        
        // Ограничиваем диапазон
        if (newHeight > EXPANDED_HEIGHT) newHeight = EXPANDED_HEIGHT;
        if (newHeight < COLLAPSED_HEIGHT) newHeight = COLLAPSED_HEIGHT;
        
        animatedHeight.setValue(newHeight);
      },
      onPanResponderRelease: (_, gestureState) => {
        const velocity = gestureState.vy;
        const currentHeight = animatedHeight.__getValue();
        
        // Определяем направление жеста с учетом скорости
        const isSwipingDown = gestureState.dy > 0 || velocity > 0.5;
        const isSwipingUp = gestureState.dy < -0 || velocity < -0.5;
        
        // Пороги для переключения
        const expandThreshold = (EXPANDED_HEIGHT + COLLAPSED_HEIGHT) / 2;
        
        if (isSwipingUp && !internalExpanded) {
          // Свайп вверх из свернутого состояния
          toggleExpand();
        } else if (isSwipingDown && internalExpanded) {
          // Свайп вниз из развернутого состояния
          toggleExpand();
        } else {
          // Автоматическое определение по текущей высоте
          if (currentHeight > expandThreshold && !internalExpanded) {
            toggleExpand();
          } else if (currentHeight <= expandThreshold && internalExpanded) {
            toggleExpand();
          } else {
            // Возврат к текущему состоянию
            animateTo(internalExpanded ? EXPANDED_HEIGHT : COLLAPSED_HEIGHT);
          }
        }
      },
    })
  ).current;

  if (!isVisible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { 
          height: animatedHeight,
          transform: [{
            translateY: animatedHeight.interpolate({
              inputRange: [COLLAPSED_HEIGHT, EXPANDED_HEIGHT],
              outputRange: [0, 0],
              extrapolate: 'clamp',
            })
          }]
        }
      ]}
      {...panResponder.panHandlers}
    >
      {/* Drag handle */}
      <TouchableOpacity 
        style={styles.dragHandle} 
        onPress={toggleExpand} 
        activeOpacity={0.7}
      >
        <View style={styles.dragIndicator} />
      </TouchableOpacity>
      <View style={styles.content}>{children}</View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(23, 43, 62, 0.97)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 5,
  },
  dragHandle: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 8,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
    borderRadius: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
});