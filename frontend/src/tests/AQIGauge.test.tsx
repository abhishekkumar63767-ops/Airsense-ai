import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AQIGauge } from '../components/AQIGauge';
import { AQIStandardResult } from '../types';

describe('AQIGauge Component', () => {
  const mockAQIResult: AQIStandardResult = {
    standard: 'Indian CPCB',
    aqi: 65,
    category: 'Satisfactory',
    color: '#84CC16',
    dominant_pollutant: 'PM2.5',
    health_advisory: 'Minor breathing discomfort to sensitive individuals.',
    sub_indices: { pm2_5: 65 },
    is_estimate: false
  };

  it('renders AQI value, category, and standard correctly', () => {
    render(<AQIGauge aqiResult={mockAQIResult} />);
    expect(screen.getByText('65')).toBeInTheDocument();
    expect(screen.getByText('Satisfactory')).toBeInTheDocument();
    expect(screen.getByText('Indian CPCB AQI')).toBeInTheDocument();
    expect(screen.getByText('PM2.5')).toBeInTheDocument();
  });

  it('displays estimate label when isEstimate is true', () => {
    render(<AQIGauge aqiResult={mockAQIResult} isEstimate={true} />);
    expect(screen.getByText('Methodological Estimate')).toBeInTheDocument();
  });
});
