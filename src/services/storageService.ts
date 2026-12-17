import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createInitialDemoStudents,
  LIVE_STUDENT_ID,
} from '../data/demoStudents';
import {
  Grado,
  MissionResult,
  NivelVisual,
  StudentProfile,
} from '../types/game';

const STORAGE_KEYS = {
  STUDENTS: '@nicaedu/demo_students_v1',
  SELECTED_NIVEL: '@nicaedu/selected_nivel_v1',
};

export interface IStorageService {
  getStudents(): Promise<StudentProfile[]>;
  saveLiveMissionResult(
    result: MissionResult,
    nivel: NivelVisual,
    grado: Grado
  ): Promise<StudentProfile[]>;
  getSelectedNivel(): Promise<NivelVisual>;
  setSelectedNivel(nivel: NivelVisual): Promise<void>;
  resetDemoData(): Promise<StudentProfile[]>;
}

class LocalStorageService implements IStorageService {
  async getStudents(): Promise<StudentProfile[]> {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEYS.STUDENTS);
      if (!raw) {
        const initial = createInitialDemoStudents();
        await AsyncStorage.setItem(
          STORAGE_KEYS.STUDENTS,
          JSON.stringify(initial)
        );
        return initial;
      }
      const parsed = JSON.parse(raw) as StudentProfile[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        const initial = createInitialDemoStudents();
        await AsyncStorage.setItem(
          STORAGE_KEYS.STUDENTS,
          JSON.stringify(initial)
        );
        return initial;
      }
      return parsed;
    } catch {
      return createInitialDemoStudents();
    }
  }

  async saveLiveMissionResult(
    result: MissionResult,
    nivel: NivelVisual,
    grado: Grado
  ): Promise<StudentProfile[]> {
    const students = await this.getStudents();
    const updated = students.map((student) => {
      if (student.id !== LIVE_STUDENT_ID) {
        return student;
      }
      // Si se repite la misma misión en vivo, guardamos el último intento más reciente arriba
      const remaining = student.misionesCompletadas.filter(
        (m) => m.missionId !== result.missionId
      );
      return {
        ...student,
        nivel,
        grado,
        misionesCompletadas: [result, ...remaining],
      };
    });

    await AsyncStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(updated));
    return updated;
  }

  async getSelectedNivel(): Promise<NivelVisual> {
    try {
      const val = await AsyncStorage.getItem(STORAGE_KEYS.SELECTED_NIVEL);
      if (val === 'preescolar' || val === 'primaria') {
        return val;
      }
      return 'preescolar';
    } catch {
      return 'preescolar';
    }
  }

  async setSelectedNivel(nivel: NivelVisual): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SELECTED_NIVEL, nivel);
    } catch {
      // No-op en caso de restricción de almacenamiento
    }
  }

  async resetDemoData(): Promise<StudentProfile[]> {
    const fresh = createInitialDemoStudents();
    await AsyncStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(fresh));
    return fresh;
  }
}

export const storageService: IStorageService = new LocalStorageService();
