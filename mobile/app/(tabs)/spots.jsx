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

export default function SpotsScreen() {
    const [spots, setSpots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchSpots = async () => {
        try {
            const res = await api.get('/spots/');
            setSpots(res.data);
        } catch (error) {
            Alert.alert('Erro', 'Não foi possível carregar as vagas.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchSpots();
        }, [])
    );

    const onRefresh = () => {
        setRefreshing(true);
        fetchSpots();
    };

    const free = spots.filter((s) => s.status === 'free').length;
    const occupied = spots.filter((s) => s.status === 'occupied').length;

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
                data={spots}
                keyExtractor={(item) => String(item.id)}
                numColumns={4}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary}
                    />
                }
                contentContainerStyle={{ padding: 16 }}
                ListHeaderComponent={
                    <>
                        <SectionTitle>Mapa de Vagas</SectionTitle>
                        <SummaryRow>
                            <SummaryItem>
                                <Ionicons name="checkmark-circle" size={18} color={theme.colors.primary} />
                                <SummaryText primary> {free} Livres</SummaryText>
                            </SummaryItem>
                            <SummaryItem>
                                <Ionicons name="close-circle" size={18} color={theme.colors.error} />
                                <SummaryText error> {occupied} Ocupadas</SummaryText>
                            </SummaryItem>
                        </SummaryRow>
                    </>
                }
                renderItem={({ item }) => (
                    <SpotBox occupied={item.status === 'occupied'}>
                        <Ionicons
                            name="car"
                            size={20}
                            color={item.status === 'occupied' ? theme.colors.error : theme.colors.primary}
                        />
                        <SpotNumber occupied={item.status === 'occupied'}>
                            {item.number}
                        </SpotNumber>
                    </SpotBox>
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
  margin-bottom: 12px;
`;

const SummaryRow = styled.View`
  flex-direction: row;
  margin-bottom: 16px;
  gap: 16px;
`;

const SummaryItem = styled.View`
  flex-direction: row;
  align-items: center;
`;

const SummaryText = styled.Text`
  font-size: 14px;
  font-weight: bold;
  color: ${({ primary, error }) =>
        primary ? theme.colors.primary : error ? theme.colors.error : theme.colors.text};
`;

const SpotBox = styled.View`
  flex: 1;
  margin: 5px;
  aspect-ratio: 1;
  background-color: ${({ occupied }) =>
        occupied ? 'rgba(255,77,77,0.1)' : 'rgba(0,102,204,0.1)'};
  border-radius: 10px;
  justify-content: center;
  align-items: center;
  border-width: 1px;
  border-color: ${({ occupied }) =>
        occupied ? theme.colors.error : theme.colors.primary};
`;

const SpotNumber = styled.Text`
  font-size: 12px;
  font-weight: bold;
  margin-top: 4px;
  color: ${({ occupied }) =>
        occupied ? theme.colors.error : theme.colors.primary};
`;