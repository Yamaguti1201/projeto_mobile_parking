import styled from 'styled-components/native';
import { theme } from '../theme';

export default function StatusBadge({ active }) {
  return (
    <Badge active={active}>
      <BadgeText active={active}>
        {active ? 'Estacionado' : 'Saiu'}
      </BadgeText>
    </Badge>
  );
}

const Badge = styled.View`
  background-color: ${({ active }) =>
    active ? 'rgba(0, 102, 204, 0.15)' : 'rgba(255, 77, 77, 0.15)'};
  border-radius: 20px;
  padding: 3px 10px;
  border-width: 1px;
  border-color: ${({ active }) =>
    active ? theme.colors.primary : theme.colors.error};
`;

const BadgeText = styled.Text`
  font-size: 11px;
  font-weight: bold;
  color: ${({ active }) =>
    active ? theme.colors.primary : theme.colors.error};
`;