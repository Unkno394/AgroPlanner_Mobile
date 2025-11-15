// app/splash-screen.tsx
import React, { useState, useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

const SplashScreenComponent: React.FC<SplashScreenProps> = ({ onAnimationComplete }) => {
  const fullText: string = "АгроПланнер";
  const [displayedText, setDisplayedText] = useState<string>("");
  const typingInterval: number = 150;

  const iconOpacity = useRef<Animated.Value>(new Animated.Value(0)).current;
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    console.log("Full text:", fullText);
    console.log("Text length:", fullText.length);
    console.log("Characters:", Array.from(fullText));

    // Анимация появления иконки
    Animated.timing(iconOpacity, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    // Тайпинг-анимация текста
    const delayTimer = setTimeout(() => {
      let index = 0;
      
      const typeCharacter = () => {
        console.log(`Typing character ${index}: '${fullText[index]}'`);
        
        if (index < fullText.length) {
          // Используем Array.from для корректной работы с юникод символами
          const newText = Array.from(fullText).slice(0, index + 1).join('');
          setDisplayedText(newText);
          index++;
          typingTimerRef.current = setTimeout(typeCharacter, typingInterval);
        } else {
          console.log("Final text:", displayedText);
          setTimeout(() => {
            console.log("Splash screen animation completed");
            onAnimationComplete();
          }, 500);
        }
      };
      
      typeCharacter();
    }, 1500);

    return () => {
      clearTimeout(delayTimer);
      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }
    };
  }, [onAnimationComplete]);

  return (
    <LinearGradient
      colors={["#d8f1daff", "#93be95ff"]}
      style={styles.container}
    >
      <View style={styles.content}>
        <Animated.Image
          source={require("../assets/images/Logo.png")}
          style={[
            styles.icon, 
            { 
              opacity: iconOpacity,
              width: 238,
              height: 238
            }
          ]}
          resizeMode="contain"
        />
        <Text style={styles.text}>{displayedText}</Text>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: 'transparent',
  },
  icon: {
    marginBottom: 30,
  },
  text: {
    fontSize: 36,
    color: "#084E36",
    fontFamily: "Montserrat-SemiBold",
    minHeight: 50,
    textAlign: 'center',
    includeFontPadding: false, // Добавляем это свойство
  },
});

export default SplashScreenComponent;