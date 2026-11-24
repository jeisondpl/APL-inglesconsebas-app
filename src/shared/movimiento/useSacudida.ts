import { useCallback } from 'react';
import {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { duraciones, GOLPES_SACUDIDA } from './movimiento.tokens';

export interface ISacudida {
  /** Estilo animado con el desplazamiento horizontal. */
  estiloSacudida: ReturnType<typeof useAnimatedStyle>;
  /** Lanza la sacudida (-8, 8, -6, 6, 0). Con reduce-motion no hace nada. */
  sacudir: () => void;
  /** `true` si la sacudida se omite por reduce-motion. */
  reducido: boolean;
}

/** Sacudida horizontal de error, como la tarjeta del login de Livic. */
export function useSacudida(): ISacudida {
  const reducido = useReducedMotion();
  const x = useSharedValue(0);

  const sacudir = useCallback(() => {
    if (reducido) {
      return;
    }
    // Solo el último golpe lleva curva propia. Los demás NO pasan `easing`: un `easing: undefined`
    // explícito pisa la curva por defecto de Reanimated y el worklet falla («undefined is not a
    // function»), lo que cerraba la app al equivocarse de PIN. Jest no lo ve (Reanimated simulado).
    const golpes = GOLPES_SACUDIDA.map((destino, i) =>
      i === GOLPES_SACUDIDA.length - 1
        ? withTiming(destino, {
            duration: duraciones.golpeSacudida,
            easing: Easing.out(Easing.quad),
          })
        : withTiming(destino, { duration: duraciones.golpeSacudida }),
    );
    x.value = withSequence(...golpes);
  }, [reducido, x]);

  const estiloSacudida = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }],
  }));

  return { estiloSacudida, sacudir, reducido };
}
