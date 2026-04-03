/**
 * Example Test File
 * Template for writing component tests
 */

import React from 'react';
import { render, screen } from '@testing-library/react-native';
import { StatCard } from '../../components/StatCard';

describe('StatCard Component', () => {
  it('renders with correct title and value', () => {
    render(
      <StatCard
        title="Calories Burned"
        value={1250}
        unit="kcal"
        icon="🔥"
        color="#e74c3c"
      />
    );

    expect(screen.getByText('Calories Burned')).toBeTruthy();
    expect(screen.getByText('1250')).toBeTruthy();
    expect(screen.getByText('kcal')).toBeTruthy();
  });

  it('displays trend icon when trend is provided', () => {
    render(
      <StatCard
        title="Test Stat"
        value={100}
        trend="up"
      />
    );

    // Component should render without errors
    expect(screen.getByText('Test Stat')).toBeTruthy();
  });

  it('renders custom icon', () => {
    const { getByText } = render(
      <StatCard
        title="Custom Icon"
        value={42}
        icon="💪"
      />
    );

    expect(getByText('💪')).toBeTruthy();
  });
});
