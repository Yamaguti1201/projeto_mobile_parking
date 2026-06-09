import styled from 'styled-components/native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';
import StatusBadge from './StatusBadge';

const formatDate = (dateStr) => {
  if (!dateStr) return '--';
  const date = new Date(dateStr);
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default function RecordCard({ record, onPress }) {
  return (
    <Card onPress={onPress} activeOpacity={0.8}>
      <CardLeft>
        <IconBox>
          <Ionicons name="car" size={22} color={theme.colors.primary} />
        </IconBox>
      </CardLeft>
      <CardBody>
        <PlateText>{record.plate || 'Sem placa'}</PlateText>
        <InfoRow>
          <Ionicons name="enter-outline" size={13} color={theme.colors.textSecondary} />
          <InfoText> {formatDate(record.entry_time)}</InfoText>
        </InfoRow>
        {record.exit_time && (
          <InfoRow>
            <Ionicons name="exit-outline" size={13} color={theme.colors.textSecondary} />
            <InfoText> {formatDate(record.exit_time)}</InfoText>
          </InfoRow>
        )}
        {record.operador_nome && (
          <InfoRow>
            <Ionicons name="person-outline" size={13} color={theme.colors.textSecondary} />
            <InfoText> {record.operador_nome}</InfoText>
          </InfoRow>
        )}
      </CardBody>
      <CardRight>
        <StatusBadge active={record.is_active} />
      </CardRight>
    </Card>
  );
}

const Card = styled.TouchableOpacity`
  background-color: ${theme.colors.surface};
  border-radius: 12px;
  padding: 14px;
  margin-bottom: 10px;
  flex-direction: row;
  align-items: center;
  border-width: 1px;
  border-color: ${theme.colors.border};
`;

const CardLeft = styled.View`
  margin-right: 12px;
`;

const IconBox = styled.View`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background-color: rgba(0, 102, 204, 0.1);
  justify-content: center;
  align-items: center;
`;

const CardBody = styled.View`
  flex: 1;
`;

const PlateText = styled.Text`
  font-size: 16px;
  font-weight: bold;
  color: ${theme.colors.text};
  margin-bottom: 4px;
  letter-spacing: 1px;
`;

const InfoRow = styled.View`
  flex-direction: row;
  align-items: center;
  margin-top: 2px;
`;

const InfoText = styled.Text`
  font-size: 12px;
  color: ${theme.colors.textSecondary};
`;

const CardRight = styled.View`
  margin-left: 8px;
  align-items: flex-end;
`;