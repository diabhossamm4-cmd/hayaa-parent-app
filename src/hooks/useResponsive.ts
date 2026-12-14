/**
 * useResponsive Hook
 * Provides responsive values for different screen sizes
 * Optimized for iPhone 13 Mini (375x812) and larger screens
 */

import { useWindowDimensions } from 'react-native';

// Screen size breakpoints
const SMALL_SCREEN_WIDTH = 380; // iPhone 13 Mini is 375
const MEDIUM_SCREEN_WIDTH = 414; // iPhone 11/12/13/14

export interface ResponsiveValues {
  // Screen info
  width: number;
  height: number;
  isSmallScreen: boolean;
  isMediumScreen: boolean;
  isLargeScreen: boolean;
  
  // Scale factors
  fontScale: number;
  spacingScale: number;
  
  // Common responsive values
  padding: {
    horizontal: number;
    vertical: number;
    card: number;
  };
  fontSize: {
    xs: number;
    sm: number;
    base: number;
    lg: number;
    xl: number;
    '2xl': number;
    '3xl': number;
  };
  iconSize: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  buttonHeight: number;
  cardBorderRadius: number;
  bannerHeight: number;
}

export function useResponsive(): ResponsiveValues {
  const { width, height } = useWindowDimensions();
  
  const isSmallScreen = width < SMALL_SCREEN_WIDTH;
  const isMediumScreen = width >= SMALL_SCREEN_WIDTH && width < MEDIUM_SCREEN_WIDTH;
  const isLargeScreen = width >= MEDIUM_SCREEN_WIDTH;
  
  // Scale factors based on screen size
  const fontScale = isSmallScreen ? 0.9 : isMediumScreen ? 0.95 : 1;
  const spacingScale = isSmallScreen ? 0.85 : isMediumScreen ? 0.92 : 1;
  
  return {
    width,
    height,
    isSmallScreen,
    isMediumScreen,
    isLargeScreen,
    fontScale,
    spacingScale,
    
    padding: {
      horizontal: isSmallScreen ? 12 : isMediumScreen ? 16 : 20,
      vertical: isSmallScreen ? 8 : isMediumScreen ? 12 : 16,
      card: isSmallScreen ? 10 : isMediumScreen ? 12 : 14,
    },
    
    fontSize: {
      xs: Math.round(10 * fontScale),
      sm: Math.round(11 * fontScale),
      base: Math.round(14 * fontScale),
      lg: Math.round(16 * fontScale),
      xl: Math.round(18 * fontScale),
      '2xl': Math.round(22 * fontScale),
      '3xl': Math.round(28 * fontScale),
    },
    
    iconSize: {
      sm: isSmallScreen ? 14 : 16,
      md: isSmallScreen ? 18 : 20,
      lg: isSmallScreen ? 22 : 26,
      xl: isSmallScreen ? 40 : 48,
    },
    
    buttonHeight: isSmallScreen ? 40 : isMediumScreen ? 44 : 48,
    cardBorderRadius: isSmallScreen ? 14 : 18,
    bannerHeight: Math.min(height * 0.25, isSmallScreen ? 160 : 210),
  };
}

/**
 * Helper function to get responsive value
 */
export function getResponsiveValue<T>(
  width: number,
  smallValue: T,
  mediumValue: T,
  largeValue: T
): T {
  if (width < SMALL_SCREEN_WIDTH) return smallValue;
  if (width < MEDIUM_SCREEN_WIDTH) return mediumValue;
  return largeValue;
}

export default useResponsive;
