import { useState, useCallback } from 'react';
import {
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import styled from 'styled-components/native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/services/api';
import { getUser } from '../../src/store/auth';
import { theme } from '../../src/theme';
import RecordCard from '../../src/components/RecordCard';

export default function DashboardScreen() {
  const [dashboard, setDashboard] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [dashRes, userData] = await Promise.all([
        api.get('/dashboard/'),
        getUser(),
      ]);
      setDashboard(dashRes.data);
      setUser(userData);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível carregar o dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  if (loading) {
    return (
      <LoadingContainer>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </LoadingContainer>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ padding: 16 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={theme.colors.primary}
        />
      }
    >
      <Header>
        <WelcomeText>Olá, {user?.username || 'Operador'} 👋</WelcomeText>
        <SubText>ParkSystem UGB</SubText>
      </Header>

      <StatsRow>
        <StatCard>
          <Ionicons name="checkmark-circle" size={28} color={theme.colors.primary} />
          <StatNumber>{dashboard?.free_spots ?? 0}</StatNumber>
          <StatLabel>Vagas Totais</StatLabel>
        </StatCard>
        <StatCard occupied>
          <Ionicons name="close-circle" size={28} color={theme.colors.error} />
          <StatNumber occupied>{dashboard?.occupied_spots ?? 0}</StatNumber>
          <StatLabel>Ocupadas</StatLabel>
        </StatCard>
        <StatCard>
          <Ionicons name="today-outline" size={28} color={theme.colors.primary} />
          <StatNumber>{dashboard?.today_records ?? 0}</StatNumber>
          <StatLabel>Hoje</StatLabel>
        </StatCard>
      </StatsRow>

      <ActionsRow>
        <ActionButton onPress={() => router.push('/camera?mode=entrada')} activeOpacity={0.8}>
          <Ionicons name="enter-outline" size={26} color="#fff" />
          <ActionButtonText>Registrar{'\n'}Entrada</ActionButtonText>
        </ActionButton>
        <ActionButton exit onPress={() => router.push('/camera?mode=saida')} activeOpacity={0.8}>
          <Ionicons name="exit-outline" size={26} color="#fff" />
          <ActionButtonText>Registrar{'\n'}Saída</ActionButtonText>
        </ActionButton>
      </ActionsRow>

      <SectionTitle>Últimos Registros</SectionTitle>

      {dashboard?.last_records?.length === 0 && (
        <EmptyText>Nenhum registro encontrado.</EmptyText>
      )}

      {dashboard?.last_records?.map((record) => (
        <RecordCard key={record.id} record={record} />
      ))}
    </ScrollView>
  );
}

const LoadingContainer = styled.View`
  flex: 1;
  background-color: ${theme.colors.background};
  justify-content: center;
  align-items: center;
`;

const Header = styled.View`
  margin-bottom: 20px;
`;

const WelcomeText = styled.Text`
  font-size: 22px;
  font-weight: bold;
  color: ${theme.colors.text};
`;

const SubText = styled.Text`
  font-size: 13px;
  color: ${theme.colors.textSecondary};
  margin-top: 2px;
`;

const StatsRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 20px;
`;

const StatCard = styled.View`
  flex: 1;
  background-color: ${theme.colors.surface};
  border-radius: 12px;
  padding: 14px 8px;
  align-items: center;
  margin-horizontal: 4px;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

const StatNumber = styled.Text`
  font-size: 24px;
  font-weight: bold;
  color: ${({ occupied }) => occupied ? theme.colors.error : theme.colors.primary};
  margin-top: 6px;
`;

const StatLabel = styled.Text`
  font-size: 11px;
  color: ${theme.colors.textSecondary};
  margin-top: 2px;
  text-align: center;
`;

const ActionsRow = styled.View`
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 24px;
  gap: 12px;
`;

const ActionButton = styled.TouchableOpacity`
  flex: 1;
  background-color: ${({ exit }) => exit ? theme.colors.error : theme.colors.primary};
  border-radius: 14px;
  padding: 18px 12px;
  align-items: center;
  justify-content: center;
  flex-direction: row;
  gap: 10px;
`;

const ActionButtonText = styled.Text`
  color: #fff;
  font-size: 15px;
  font-weight: bold;
`;

const SectionTitle = styled.Text`
  font-size: 16px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 12px;
`;

const EmptyText = styled.Text`
  color: ${theme.colors.textSecondary};
  text-align: center;
  margin-top: 20px;
`;