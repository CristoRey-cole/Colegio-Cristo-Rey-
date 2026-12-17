export type NivelVisual = 'preescolar' | 'primaria';

export type Grado = 'preescolar' | 'primaria_baja' | 'primaria_alta';

export type Materia =
  | 'matematicas'
  | 'lengua'
  | 'ciencias'
  | 'historia'
  | 'sociologia';

export type TipoMinijuego =
  | 'QuizVisual'
  | 'EmparejarPares'
  | 'ConstructorPalabras';

export interface BaseChallenge {
  id: string;
  materia: Materia;
  grado: Grado;
  tipo: TipoMinijuego;
  pregunta: string;
  instruccion?: string;
  explicacionBreve: string;
}

export interface QuizOption {
  id: string;
  texto: string;
  emoji?: string;
}

export interface QuizVisualChallenge extends BaseChallenge {
  tipo: 'QuizVisual';
  ilustracionEmoji?: string;
  opciones: QuizOption[];
  respuestaCorrectaId: string;
}

export interface MatchPair {
  id: string;
  izquierda: string;
  izquierdaEmoji?: string;
  derecha: string;
  derechaEmoji?: string;
}

export interface EmparejarParesChallenge extends BaseChallenge {
  tipo: 'EmparejarPares';
  pares: MatchPair[];
}

export interface ConstructorPalabrasChallenge extends BaseChallenge {
  tipo: 'ConstructorPalabras';
  ilustracionEmoji?: string;
  pista?: string;
  palabraObjetivo: string;
  modo: 'letras' | 'silabas';
  fichas: string[];
  respuestaSecuencia: string[];
}

export type Challenge =
  | QuizVisualChallenge
  | EmparejarParesChallenge
  | ConstructorPalabrasChallenge;

export interface Mission {
  id: string;
  titulo: string;
  subtitulo: string;
  nivelVisual: NivelVisual;
  grado: Grado;
  duracionEstimadaMin: number;
  iconoEmoji: string;
  colorAcento: string;
  retos: Challenge[];
}

export interface AttemptRecord {
  retoId: string;
  materia: Materia;
  grado: Grado;
  tipo: TipoMinijuego;
  intentos: number;
  puntajeObtenido: number;
  puntajeMaximo: number;
  primerIntento: boolean;
}

export type EscalaNicaragua = 'AA' | 'AS' | 'AF' | 'AI';

export type IndicadorPreescolar = 'Destacado' | 'Logrado' | 'En proceso';

export interface MissionResult {
  id: string;
  missionId: string;
  missionTitulo: string;
  nivelVisual: NivelVisual;
  grado: Grado;
  fechaISO: string;
  puntajeTotal: number;
  puntajeMaximo: number;
  porcentaje: number;
  escalaNicaragua?: EscalaNicaragua;
  indicadorPreescolar?: IndicadorPreescolar;
  estrellasPreescolar?: number;
  duracionSegundos: number;
  detallesRetos: AttemptRecord[];
}

export interface StudentProfile {
  id: string;
  nombre: string;
  avatarEmoji: string;
  nivel: NivelVisual;
  grado: Grado;
  esDemoEnVivo?: boolean;
  misionesCompletadas: MissionResult[];
}

export interface SubjectStats {
  materia: Materia;
  retosCompletados: number;
  intentosTotales: number;
  aciertosPrimerIntento: number;
  aciertosConReintentos: number;
  precisionPorcentaje: number;
  promedioIntentos: number;
}
