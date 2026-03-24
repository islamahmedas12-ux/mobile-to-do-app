import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  SafeAreaView,
} from 'react-native';
import { Button } from 'react-native-paper';
import { FlatList } from 'react-native-gesture-handler';
import { useAppStore } from '../store/useAppStore';
import { colors, spacing, typography } from '../styles/theme';
import { globalStyles } from '../styles/global';

const { width: screenWidth } = Dimensions.get('window');

const onboardingData = [
  {
    id: '1',
    title: 'نظم مهامك بسهولة',
    description: 'أنشئ وأدر مهامك اليومية بطريقة بسيطة وفعالة',
    icon: 'check-circle',
  },
  {
    id: '2',
    title: 'صنف واترتب',
    description: 'قم بتصنيف مهامك وترتيبها حسب الأولوية والموضوع',
    icon: 'folder-multiple',
  },
  {
    id: '3',
    title: 'تذكيرات ذكية',
    description: 'احصل على تنبيهات لمهامك المهمة في الوقت المناسب',
    icon: 'bell',
  },
  {
    id: '4',
    title: 'ابدأ الآن!',
    description: 'جاهز للبدء؟ أنشئ حسابك واستمتع بتطبيق إدارة المهام',
    icon: 'rocket',
  },
];

interface OnboardingItemProps {
  item: typeof onboardingData[0];
  index: number;
}

const OnboardingItem: React.FC<OnboardingItemProps> = ({ item }) => {
  return (
    <View style={styles.slide}>
      <View style={styles.imageContainer}>
        <View style={styles.iconPlaceholder}>
          <Text style={styles.iconText}>{item.icon}</Text>
        </View>
      </View>

      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  );
};

export function OnboardingScreen() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const { completeOnboarding } = useAppStore();

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      flatListRef.current?.scrollToIndex({ index: nextIndex });
    } else {
      completeOnboarding();
    }
  };

  const handleSkip = () => {
    completeOnboarding();
  };

  const handleScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = Math.round(event.nativeEvent.contentOffset.x / slideSize);
    setCurrentIndex(index);
  };

  const isLastSlide = currentIndex === onboardingData.length - 1;

  return (
    <SafeAreaView style={globalStyles.container}>
      <View style={styles.container}>
        {/* Skip Button */}
        {!isLastSlide && (
          <View style={styles.skipContainer}>
            <Button
              mode="text"
              onPress={handleSkip}
              textColor={colors.zinc[400]}
            >
              تخطي
            </Button>
          </View>
        )}

        {/* Slides */}
        <FlatList
          ref={flatListRef}
          data={onboardingData}
          renderItem={({ item, index }) => (
            <OnboardingItem item={item} index={index} />
          )}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={handleScroll}
          keyExtractor={(item) => item.id}
        />

        {/* Pagination Dots */}
        <View style={styles.pagination}>
          {onboardingData.map((_, index) => (
            <View
              key={index}
              style={[
                styles.dot,
                index === currentIndex && styles.activeDot,
              ]}
            />
          ))}
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={handleNext}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            {isLastSlide ? 'ابدأ الآن' : 'التالي'}
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  skipContainer: {
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  slide: {
    width: screenWidth,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  imageContainer: {
    flex: 0.6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconPlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.indigo[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    color: colors.zinc[50],
    fontSize: typography.fontSizes.xl,
    fontWeight: typography.fontWeights.bold,
  },
  textContainer: {
    flex: 0.4,
    alignItems: 'center',
    paddingHorizontal: spacing.md,
  },
  title: {
    fontSize: typography.fontSizes['3xl'],
    fontWeight: typography.fontWeights.bold,
    color: colors.zinc[50],
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  description: {
    fontSize: typography.fontSizes.lg,
    color: colors.zinc[400],
    textAlign: 'center',
    lineHeight: 28,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.zinc[600],
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: colors.indigo[500],
    width: 24,
  },
  buttonContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  button: {
    borderRadius: 12,
  },
  buttonContent: {
    height: 56,
  },
});