import { useState, useCallback } from 'react';
import {
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import styled from 'styled-components/native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/services/api';
import { theme } from '../../src/theme';
import RecordCard from '../../src/components/RecordCard';
import StatusBadge from '../../src/components/StatusBadge';

const formatDuration = (entry, exit) => {
  if (!entry || !exit) return null;
  const diff = new Date(exit) - new Date(entry);
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}min`;
};

export default function RecordsScreen() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState(null);

  const fetchRecords = async () => {
    try {
      const res = await api.get('/historico/');
      setRecords(res.data);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar o histórico.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchRecords();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchRecords();
  };

  if (loading) {
    return (
      <LoadingContainer>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </LoadingContainer>
    );
  }

  return (
    <Container>
      <FlatList
        data={records}
        keyExtractor={(item) => String(item.id)}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary}
          />
        }
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <EmptyText>Nenhum registro encontrado.</EmptyText>
        }
        ListHeaderComponent={
          <SectionTitle>Histórico de Registros</SectionTitle>
        }
        renderItem={({ item }) => (
          <>
            <RecordCard
              record={item}
              onPress={() => setSelected(selected?.id === item.id ? null : item)}
            />
            {selected?.id === item.id && (
              <DetailCard>
                <DetailTitle>Detalhes do Registro</DetailTitle>
                <DetailRow>
                  <Ionicons name="card-outline" size={16} color={theme.colors.primary} />
                  <DetailLabel> Placa: </DetailLabel>
                  <DetailValue>{item.plate || 'Não identificada'}</DetailValue>
                </DetailRow>
                <DetailRow>
                  <Ionicons name="enter-outline" size={16} color={theme.colors.primary} />
                  <DetailLabel> Entrada: </DetailLabel>
                  <DetailValue>
                    {new Date(item.entry_time).toLocaleString('pt-BR')}
                  </DetailValue>
                </DetailRow>
                {item.exit_time && (
                  <>
                    <DetailRow>
                      <Ionicons name="exit-outline" size={16} color={theme.colors.primary} />
                      <DetailLabel> Saída: </DetailLabel>
                      <DetailValue>
                        {new Date(item.exit_time).toLocaleString('pt-BR')}
                      </DetailValue>
                    </DetailRow>
                    <DetailRow>
                      <Ionicons name="time-outline" size={16} color={theme.colors.primary} />
                      <DetailLabel> Permanência: </DetailLabel>
                      <DetailValue>
                        {formatDuration(item.entry_time, item.exit_time)}
                      </DetailValue>
                    </DetailRow>
                  </>
                )}
                {item.colaborador && (
                  <DetailRow>
                    <Ionicons name="person-outline" size={16} color={theme.colors.primary} />
                    <DetailLabel> Operador: </DetailLabel>
                    <DetailValue>{item.colaborador}</DetailValue>
                  </DetailRow>
                )}
                <StatusRow>
                  <StatusBadge active={item.is_active} />
                </StatusRow>
              </DetailCard>
            )}
          </>
        )}
      />
    </Container>
  );
}

const Container = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
`;

const LoadingContainer = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
  justify-content: center;
  align-items: center;
`;

const SectionTitle = styled.Text`
  font-size: 18px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 16px;
`;

const EmptyText = styled.Text`
  color: ${theme.colors.textSecondary};
  text-align: center;
  margin-top: 40px;
  font-size: 15px;
`;

const DetailCard = styled.View`
  background-color: ${theme.colors.surfaceLight};
  border-radius: 12px;
  padding: 16px;
  margin-top: -6px;
  margin-bottom: 10px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

const DetailTitle = styled.Text`
  font-size: 14px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 12px;
`;

const DetailRow = styled.View`
  flex-direction: row;
  align-items: center;
  margin-bottom: 8px;
`;

const DetailLabel = styled.Text`
  font-size: 13px;
  color: ${theme.colors.textSecondary};
`;

const DetailValue = styled.Text`
  font-size: 13px;
  color: ${theme.colors.text};
  font-weight: bold;
  flex-shrink: 1;
`;

const StatusRow = styled.View`
  margin-top: 8px;
  align-items: flex-start;
`;