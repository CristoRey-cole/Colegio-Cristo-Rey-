import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { MissionPlayScreen } from '../../screens/MissionPlayScreen';

export default function MissionRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const missionId = Array.isArray(id) ? id[0] : id ?? '';

  return <MissionPlayScreen key={missionId} missionId={missionId} />;
}
