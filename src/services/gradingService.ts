import {
  AttemptRecord,
  EscalaNicaragua,
  IndicadorPreescolar,
  Materia,
  Mission,
  MissionResult,
  SubjectStats,
} from '../types/game';

export const CHALLENGE_MAX_POINTS = 100;

/**
 * Regla pedagógica oficial de la demo:
 * - 1.er intento: 100% del valor del reto
 * - 2.º intento: 60% del valor del reto
 * - 3.er intento o más: 25% del valor del reto
 */
export function calculateChallengeScore(
  intentos: number,
  maxPoints: number = CHALLENGE_MAX_POINTS
): number {
  if (intentos <= 1) return maxPoints;
  if (intentos === 2) return Math.round(maxPoints * 0.6);
  return Math.round(maxPoints * 0.25);
}

/**
 * Escala cualitativa oficial de Primaria en Nicaragua:
 * - AA: Aprendizaje Avanzado (90–100)
 * - AS: Aprendizaje Satisfactorio (76–89)
 * - AF: Aprendizaje Fundamental (60–75)
 * - AI: Aprendizaje Inicial (0–59)
 */
export function getNicaraguaScale(porcentaje: number): EscalaNicaragua {
  if (porcentaje >= 90) return 'AA';
  if (porcentaje >= 76) return 'AS';
  if (porcentaje >= 60) return 'AF';
  return 'AI';
}

export function getPreescolarEvaluation(porcentaje: number): {
  indicador: IndicadorPreescolar;
  estrellas: number;
} {
  if (porcentaje >= 85) {
    return { indicador: 'Destacado', estrellas: 3 };
  }
  if (porcentaje >= 60) {
    return { indicador: 'Logrado', estrellas: 2 };
  }
  return { indicador: 'En proceso', estrellas: 1 };
}

export function buildMissionResult(
  mission: Mission,
  detallesRetos: AttemptRecord[],
  duracionSegundos: number
): MissionResult {
  const puntajeTotal = detallesRetos.reduce(
    (sum, item) => sum + item.puntajeObtenido,
    0
  );
  const puntajeMaximo = detallesRetos.reduce(
    (sum, item) => sum + item.puntajeMaximo,
    0
  );
  const porcentaje =
    puntajeMaximo > 0 ? Math.round((puntajeTotal / puntajeMaximo) * 100) : 0;

  const base: MissionResult = {
    id: `res-${mission.id}-${Date.now()}`,
    missionId: mission.id,
    missionTitulo: mission.titulo,
    nivelVisual: mission.nivelVisual,
    grado: mission.grado,
    fechaISO: new Date().toISOString(),
    puntajeTotal,
    puntajeMaximo,
    porcentaje,
    duracionSegundos,
    detallesRetos,
  };

  if (mission.nivelVisual === 'preescolar') {
    const evalPre = getPreescolarEvaluation(porcentaje);
    base.indicadorPreescolar = evalPre.indicador;
    base.estrellasPreescolar = evalPre.estrellas;
  } else {
    base.escalaNicaragua = getNicaraguaScale(porcentaje);
  }

  return base;
}

const ALL_MATERIAS: Materia[] = [
  'matematicas',
  'lengua',
  'ciencias',
  'historia',
  'sociologia',
];

export function computeSubjectBreakdown(
  misiones: MissionResult[]
): SubjectStats[] {
  const acc = new Map<
    Materia,
    {
      retos: number;
      intentos: number;
      primerIntento: number;
      conReintentos: number;
      puntos: number;
      maxPuntos: number;
    }
  >();

  for (const m of ALL_MATERIAS) {
    acc.set(m, {
      retos: 0,
      intentos: 0,
      primerIntento: 0,
      conReintentos: 0,
      puntos: 0,
      maxPuntos: 0,
    });
  }

  for (const mission of misiones) {
    for (const reto of mission.detallesRetos) {
      const bucket = acc.get(reto.materia);
      if (!bucket) continue;
      bucket.retos += 1;
      bucket.intentos += reto.intentos;
      if (reto.primerIntento) {
        bucket.primerIntento += 1;
      } else {
        bucket.conReintentos += 1;
      }
      bucket.puntos += reto.puntajeObtenido;
      bucket.maxPuntos += reto.puntajeMaximo;
    }
  }

  return ALL_MATERIAS.map((materia) => {
    const b = acc.get(materia)!;
    const precisionPorcentaje =
      b.maxPuntos > 0 ? Math.round((b.puntos / b.maxPuntos) * 100) : 0;
    const promedioIntentos =
      b.retos > 0 ? Number((b.intentos / b.retos).toFixed(1)) : 0;

    return {
      materia,
      retosCompletados: b.retos,
      intentosTotales: b.intentos,
      aciertosPrimerIntento: b.primerIntento,
      aciertosConReintentos: b.conReintentos,
      precisionPorcentaje,
      promedioIntentos,
    };
  });
}

export function computeStudentOverview(misiones: MissionResult[]) {
  if (misiones.length === 0) {
    return {
      totalMisiones: 0,
      promedioGeneral: 0,
      escalaNicaragua: 'AI' as EscalaNicaragua,
      totalRetos: 0,
      primerIntento: 0,
      conReintentos: 0,
      estrellasPromedio: 0,
    };
  }

  const promedioGeneral = Math.round(
    misiones.reduce((acc, m) => acc + m.porcentaje, 0) / misiones.length
  );

  let totalRetos = 0;
  let primerIntento = 0;
  let conReintentos = 0;

  for (const m of misiones) {
    for (const d of m.detallesRetos) {
      totalRetos += 1;
      if (d.primerIntento) primerIntento += 1;
      else conReintentos += 1;
    }
  }

  const estrellasList = misiones
    .map((m) => m.estrellasPreescolar)
    .filter((v): v is number => typeof v === 'number');

  const estrellasPromedio =
    estrellasList.length > 0
      ? Number(
          (
            estrellasList.reduce((a, b) => a + b, 0) / estrellasList.length
          ).toFixed(1)
        )
      : getPreescolarEvaluation(promedioGeneral).estrellas;

  return {
    totalMisiones: misiones.length,
    promedioGeneral,
    escalaNicaragua: getNicaraguaScale(promedioGeneral),
    totalRetos,
    primerIntento,
    conReintentos,
    estrellasPromedio,
  };
}
