import React, { memo, useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import {
  Canvas,
  DashPathEffect,
  Group,
  Line,
  Rect as SkiaRect,
} from '@shopify/react-native-skia';
import type { SharedValue } from 'react-native-reanimated';
import { useDerivedValue } from 'react-native-reanimated';

import type { Candle } from '../domain/types';
import { colors } from '../theme';

interface ChartDimensions {
  width: number;
  height: number;
}

interface CandleGeometry {
  x: number;
  openY: number;
  closeY: number;
  highY: number;
  lowY: number;
  volumeY: number;
  volumeHeight: number;
  up: boolean;
}

interface ChartLayout {
  plotLeft: number;
  plotRight: number;
  plotTop: number;
  priceBottom: number;
  volumeTop: number;
  volumeBottom: number;
  slotWidth: number;
  bodyWidth: number;
  nowX: number;
  priceMin: number;
  priceMax: number;
  historical: CandleGeometry[];
  future: CandleGeometry[];
}

function priceLabel(value: number): string {
  if (value >= 1000) return value.toFixed(0);
  if (value >= 100) return value.toFixed(1);
  return value.toFixed(2);
}

function createLayout(
  dimensions: ChartDimensions,
  historicalCandles: readonly Candle[],
  futureCandles: readonly Candle[],
  futureCapacity: number,
): ChartLayout {
  const plotLeft = 10;
  const plotRight = Math.max(plotLeft + 100, dimensions.width - 54);
  const plotTop = 13;
  const volumeBottom = dimensions.height - 12;
  const volumeTop = dimensions.height - 51;
  const priceBottom = volumeTop - 10;
  const visibleCandles = [...historicalCandles, ...futureCandles];
  const priceMinRaw = Math.min(...visibleCandles.map((candle) => candle.low));
  const priceMaxRaw = Math.max(...visibleCandles.map((candle) => candle.high));
  const pricePadding = Math.max(0.01, (priceMaxRaw - priceMinRaw) * 0.08);
  const priceMin = priceMinRaw - pricePadding;
  const priceMax = priceMaxRaw + pricePadding;
  const maxVolume = Math.max(1, ...visibleCandles.map((candle) => candle.volume));
  const totalSlots = historicalCandles.length + futureCapacity + 2;
  const slotWidth = (plotRight - plotLeft) / totalSlots;
  const bodyWidth = Math.max(2.2, Math.min(8.5, slotWidth * 0.62));

  const toY = (price: number) => {
    const ratio = (priceMax - price) / Math.max(0.01, priceMax - priceMin);
    return plotTop + ratio * (priceBottom - plotTop);
  };

  const geometry = (candle: Candle, index: number): CandleGeometry => {
    const volumeHeight = Math.max(1, (candle.volume / maxVolume) * (volumeBottom - volumeTop));
    return {
      x: plotLeft + (index + 0.5) * slotWidth,
      openY: toY(candle.open),
      closeY: toY(candle.close),
      highY: toY(candle.high),
      lowY: toY(candle.low),
      volumeY: volumeBottom - volumeHeight,
      volumeHeight,
      up: candle.close >= candle.open,
    };
  };

  return {
    plotLeft,
    plotRight,
    plotTop,
    priceBottom,
    volumeTop,
    volumeBottom,
    slotWidth,
    bodyWidth,
    nowX: plotLeft + historicalCandles.length * slotWidth,
    priceMin,
    priceMax,
    historical: historicalCandles.map((candle, index) => geometry(candle, index)),
    future: futureCandles.map((candle, index) => geometry(candle, historicalCandles.length + index)),
  };
}

const CandleGlyph = memo(function CandleGlyph({
  candle,
  bodyWidth,
  fadedVolume = false,
}: {
  candle: CandleGeometry;
  bodyWidth: number;
  fadedVolume?: boolean;
}) {
  const color = candle.up ? colors.green : colors.red;
  const bodyTop = Math.min(candle.openY, candle.closeY);
  const bodyHeight = Math.max(1.5, Math.abs(candle.openY - candle.closeY));
  return (
    <Group>
      <Line
        color={color}
        p1={{ x: candle.x, y: candle.highY }}
        p2={{ x: candle.x, y: candle.lowY }}
        strokeWidth={1.15}
      />
      <SkiaRect
        color={color}
        height={bodyHeight}
        width={bodyWidth}
        x={candle.x - bodyWidth / 2}
        y={bodyTop}
      />
      <SkiaRect
        color={color}
        height={candle.volumeHeight}
        opacity={fadedVolume ? 0.16 : 0.22}
        width={Math.max(1.4, bodyWidth * 0.82)}
        x={candle.x - (bodyWidth * 0.82) / 2}
        y={candle.volumeY}
      />
    </Group>
  );
});

function FutureCandleGlyph({
  candle,
  bodyWidth,
  index,
  count,
  revealProgress,
}: {
  candle: CandleGeometry;
  bodyWidth: number;
  index: number;
  count: number;
  revealProgress: SharedValue<number>;
}) {
  const opacity = useDerivedValue(() => {
    const start = index / Math.max(1, count);
    const end = (index + 0.82) / Math.max(1, count);
    const raw = (revealProgress.value - start) / Math.max(0.001, end - start);
    return Math.min(1, Math.max(0, raw));
  });

  return (
    <Group opacity={opacity}>
      <CandleGlyph bodyWidth={bodyWidth} candle={candle} />
    </Group>
  );
}

export const CandlestickChart = memo(function CandlestickChart({
  historicalCandles,
  futureCandles = [],
  futureCapacity,
  revealProgress,
  height,
}: {
  historicalCandles: readonly Candle[];
  futureCandles?: readonly Candle[];
  futureCapacity: number;
  revealProgress: SharedValue<number>;
  height: number;
}) {
  const [dimensions, setDimensions] = useState<ChartDimensions>({ width: 320, height });
  const layout = useMemo(
    () => createLayout(dimensions, historicalCandles, futureCandles, futureCapacity),
    [dimensions, futureCandles, futureCapacity, historicalCandles],
  );

  const onLayout = (event: LayoutChangeEvent) => {
    const next = event.nativeEvent.layout;
    if (next.width !== dimensions.width || next.height !== dimensions.height) {
      setDimensions({ width: next.width, height: next.height });
    }
  };

  const priceTicks = Array.from({ length: 5 }, (_, index) => {
    const ratio = index / 4;
    return {
      value: layout.priceMax - ratio * (layout.priceMax - layout.priceMin),
      y: layout.plotTop + ratio * (layout.priceBottom - layout.plotTop),
    };
  });

  return (
    <View
      accessibilityLabel={`Candlestick chart with ${historicalCandles.length} historical candles. Future data ${futureCandles.length ? 'is revealing' : 'is hidden'}.`}
      onLayout={onLayout}
      style={[styles.container, { height }]}
    >
      <Canvas style={StyleSheet.absoluteFill}>
        {priceTicks.map((tick, index) => (
          <Line
            color={colors.grid}
            key={`horizontal-${index}`}
            p1={{ x: layout.plotLeft, y: tick.y }}
            p2={{ x: layout.plotRight, y: tick.y }}
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: 6 }, (_, index) => {
          const x = layout.plotLeft + ((layout.plotRight - layout.plotLeft) * index) / 5;
          return (
            <Line
              color={colors.grid}
              key={`vertical-${index}`}
              p1={{ x, y: layout.plotTop }}
              p2={{ x, y: layout.volumeBottom }}
              strokeWidth={1}
            />
          );
        })}
        <Line
          color={colors.border}
          p1={{ x: layout.plotLeft, y: layout.volumeTop - 5 }}
          p2={{ x: layout.plotRight, y: layout.volumeTop - 5 }}
          strokeWidth={1}
        />
        {layout.historical.map((candle, index) => (
          <CandleGlyph bodyWidth={layout.bodyWidth} candle={candle} fadedVolume key={`h-${index}`} />
        ))}
        {layout.future.map((candle, index) => (
          <FutureCandleGlyph
            bodyWidth={layout.bodyWidth}
            candle={candle}
            count={layout.future.length}
            index={index}
            key={`f-${index}`}
            revealProgress={revealProgress}
          />
        ))}
        <Line
          color={colors.purpleBright}
          p1={{ x: layout.nowX, y: layout.plotTop }}
          p2={{ x: layout.nowX, y: layout.volumeBottom }}
          strokeWidth={1}
        >
          <DashPathEffect intervals={[5, 5]} />
        </Line>
      </Canvas>

      <View pointerEvents="none" style={[styles.nowLabel, { left: layout.nowX - 18 }]}> 
        <Text style={styles.nowText}>NOW</Text>
      </View>
      {priceTicks.map((tick, index) => (
        <Text
          key={`price-${index}`}
          pointerEvents="none"
          style={[styles.priceLabel, { top: tick.y - 7 }]}
        >
          {priceLabel(tick.value)}
        </Text>
      ))}
      <Text pointerEvents="none" style={[styles.volumeLabel, { top: layout.volumeTop - 1 }]}>VOL</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: colors.backgroundRaised,
  },
  nowLabel: {
    position: 'absolute',
    top: 2,
    minWidth: 36,
    paddingVertical: 3,
    paddingHorizontal: 5,
    borderRadius: 5,
    backgroundColor: colors.purple,
    alignItems: 'center',
  },
  nowText: { color: colors.text, fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  priceLabel: {
    position: 'absolute',
    right: 5,
    color: colors.textMuted,
    fontVariant: ['tabular-nums'],
    fontSize: 9,
    fontWeight: '600',
  },
  volumeLabel: {
    position: 'absolute',
    left: 12,
    color: colors.textDim,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
});
