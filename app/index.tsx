import { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

const questions = [
  {
    question: "Какой цвет сигнала светофора означает движение?",
    options: ["Красный", "Жёлтый", "Зелёный"],
    answer: "Зелёный",
  },
  {
    question: "Разрешено ли ехать на жёлтый сигнал?",
    options: ["Да", "Нет", "Только если не успеваешь остановиться"],
    answer: "Только если не успеваешь остановиться",
  },
  {
    question: "Кто имеет преимущество на пешеходном переходе?",
    options: ["Водитель", "Пешеход", "Кто быстрее"],
    answer: "Пешеход",
  },
  {
    question: "Что означает знак 'STOP'?",
    options: ["Снизить скорость", "Полная остановка", "Проехать быстро"],
    answer: "Полная остановка",
  },
  {
    question: "Можно ли пользоваться телефоном за рулём?",
    options: ["Да", "Нет", "Только с наушниками"],
    answer: "Нет",
  },
  {
    question: "С какой стороны разрешён обгон?",
    options: ["Слева", "Справа", "Любой"],
    answer: "Слева",
  },
  {
    question: "Какой ремень безопасности должен быть пристёгнут?",
    options: ["Только водитель", "Все пассажиры", "Никто"],
    answer: "Все пассажиры",
  },
  {
    question: "Что означает мигающий зелёный сигнал?",
    options: ["Можно ехать быстрее", "Скоро переключится на жёлтый", "Стоп"],
    answer: "Скоро переключится на жёлтый",
  },
  {
    question: "Можно ли проезжать на красный свет?",
    options: ["Да", "Нет", "Если нет машин"],
    answer: "Нет",
  },
  {
    question: "Где запрещена остановка?",
    options: ["На перекрёстке", "На парковке", "Во дворе"],
    answer: "На перекрёстке",
  },
];

export default function QuizScreen() {
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const cardX = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(1)).current;
  const cardScale = useRef(new Animated.Value(1)).current;

  const buttonScales = useRef(
    questions[index].options.map(() => new Animated.Value(1))
  ).current;

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) =>
        Math.abs(gesture.dx) > 8 && selected === null && !finished,
      onPanResponderMove: (_, gesture) => {
        cardX.setValue(gesture.dx);
      },
      onPanResponderRelease: (_, gesture) => {
        Animated.spring(cardX, {
          toValue: 0,
          useNativeDriver: true,
          friction: 6,
        }).start();

        if (gesture.dx > 120 || gesture.dx < -120) {
          pulseCard();
        }
      },
    })
  ).current;

  const pulseCard = () => {
    Animated.sequence([
      Animated.timing(cardScale, {
        toValue: 1.02,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(cardScale, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateButton = (buttonIndex: number) => {
    Animated.sequence([
      Animated.timing(buttonScales[buttonIndex], {
        toValue: 0.96,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(buttonScales[buttonIndex], {
        toValue: 1,
        useNativeDriver: true,
        friction: 4,
      }),
    ]).start();
  };

  const goNext = () => {
    Animated.parallel([
      Animated.timing(cardX, {
        toValue: -width,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(cardOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(() => {
      cardX.setValue(width);
      cardOpacity.setValue(0);

      if (index + 1 < questions.length) {
        setIndex((prev) => prev + 1);
      } else {
        setFinished(true);
      }

      setSelected(null);

      Animated.parallel([
        Animated.timing(cardX, {
          toValue: 0,
          duration: 260,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: 260,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const handleAnswer = (option: string, optionIndex: number) => {
    if (selected !== null) return;

    animateButton(optionIndex);
    setSelected(option);

    const isCorrect = option === questions[index].answer;
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setTimeout(() => {
      goNext();
    }, 900);
  };

  const restart = () => {
    setIndex(0);
    setScore(0);
    setFinished(false);
    setSelected(null);
    cardX.setValue(0);
    cardOpacity.setValue(1);
    cardScale.setValue(1);
  };

  const percent = Math.round((score / questions.length) * 100);

  let message = "";
  if (percent < 50) {
    message = "Вам следует подучить материал";
  } else if (percent >= 50 && percent <= 80) {
    message = "Удовлетворительно";
  } else if (percent > 95) {
    message = "Отлично";
  } else {
    message = "Хорошо";
  }

  const tilt = cardX.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: ["-8deg", "0deg", "8deg"],
    extrapolate: "clamp",
  });

  if (finished) {
    return (
      <View style={styles.screen}>
        <View style={styles.topBar}>
          <Text style={styles.brand}>STAKE QUIZ</Text>
          <View style={styles.balanceBox}>
            <Text style={styles.balanceText}>⭐ {score}</Text>
          </View>
        </View>

        <View style={styles.resultCard}>
          <View style={styles.glowGreen} />
          <Text style={styles.resultTitle}>Результат</Text>
          <Text style={styles.resultScore}>
            {score}/{questions.length}
          </Text>
          <Text style={styles.resultPercent}>{percent}%</Text>
          <Text style={styles.resultMessage}>{message}</Text>

          <TouchableOpacity style={styles.restartBtn} onPress={restart}>
            <Text style={styles.restartText}>Заново</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <View style={styles.topBar}>
        <Text style={styles.brand}>STAKE QUIZ</Text>
        <View style={styles.balanceBox}>
          <Text style={styles.balanceText}>⭐ {score}</Text>
        </View>
      </View>

      <View style={styles.progressRow}>
        <Text style={styles.progressText}>
          Вопрос {index + 1} / {questions.length}
        </Text>
        <Text style={styles.progressText}>{Math.round(((index + 1) / questions.length) * 100)}%</Text>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${((index + 1) / questions.length) * 100}%` },
          ]}
        />
      </View>

      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.card,
          {
            opacity: cardOpacity,
            transform: [
              { translateX: cardX },
              { rotate: tilt },
              { scale: cardScale },
            ],
          },
        ]}
      >
        <View style={styles.glowBlue} />

        <Text style={styles.category}>ПДД KAZAKHSTAN</Text>
        <Text style={styles.question}>{questions[index].question}</Text>

        {questions[index].options.map((option, optionIndex) => {
          const isSelected = option === selected;
          const isCorrect = option === questions[index].answer;

          let backgroundColor = "#1a2333";
          let borderColor = "#243041";

          if (isSelected) {
            backgroundColor = isCorrect ? "#163927" : "#3d1e24";
            borderColor = isCorrect ? "#22c55e" : "#ef4444";
          }

          return (
            <Animated.View
              key={option}
              style={{
                transform: [{ scale: buttonScales[optionIndex] }],
              }}
            >
              <TouchableOpacity
                style={[
                  styles.optionBtn,
                  {
                    backgroundColor,
                    borderColor,
                  },
                ]}
                onPress={() => handleAnswer(option, optionIndex)}
                disabled={selected !== null}
                activeOpacity={0.9}
              >
                <Text style={styles.optionText}>{option}</Text>
              </TouchableOpacity>
            </Animated.View>
          );
        })}

        <Text style={styles.swipeHint}>Свайпни карточку влево/вправо ⚡</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0f172a",
    paddingTop: 70,
    paddingHorizontal: 16,
  },

  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },

  brand: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 1,
  },

  balanceBox: {
    backgroundColor: "#1e293b",
    borderWidth: 1,
    borderColor: "#243041",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },

  balanceText: {
    color: "#22c55e",
    fontSize: 16,
    fontWeight: "700",
  },

  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  progressText: {
    color: "#94a3b8",
    fontSize: 13,
    fontWeight: "600",
  },

  progressTrack: {
    height: 10,
    backgroundColor: "#1e293b",
    borderRadius: 999,
    overflow: "hidden",
    marginBottom: 24,
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#22c55e",
    borderRadius: 999,
  },

  card: {
    backgroundColor: "#111827",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#243041",
    padding: 18,
    shadowColor: "#22c55e",
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
    overflow: "hidden",
  },

  glowBlue: {
    position: "absolute",
    top: -80,
    right: -60,
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "#2563eb",
    opacity: 0.16,
  },

  glowGreen: {
    position: "absolute",
    top: -70,
    right: -40,
    width: 170,
    height: 170,
    borderRadius: 999,
    backgroundColor: "#22c55e",
    opacity: 0.14,
  },

  category: {
    color: "#22c55e",
    fontSize: 12,
    fontWeight: "800",
    marginBottom: 12,
    letterSpacing: 1,
  },

  question: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 32,
    marginBottom: 20,
  },

  optionBtn: {
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },

  optionText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },

  swipeHint: {
    color: "#64748b",
    textAlign: "center",
    marginTop: 8,
    fontSize: 12,
  },

  resultCard: {
    backgroundColor: "#111827",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#243041",
    padding: 24,
    alignItems: "center",
    marginTop: 30,
    overflow: "hidden",
    shadowColor: "#22c55e",
    shadowOpacity: 0.2,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  resultTitle: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "800",
  },

  resultScore: {
    color: "#22c55e",
    fontSize: 34,
    fontWeight: "900",
    marginTop: 14,
  },

  resultPercent: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "700",
    marginTop: 10,
  },

  resultMessage: {
    color: "#94a3b8",
    fontSize: 17,
    textAlign: "center",
    marginTop: 10,
  },

  restartBtn: {
    marginTop: 24,
    backgroundColor: "#22c55e",
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 36,
    shadowColor: "#22c55e",
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 6,
  },

  restartText: {
    color: "#04110a",
    fontSize: 18,
    fontWeight: "900",
  },
});