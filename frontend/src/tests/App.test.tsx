import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { App } from '../App';

// Mock fetch responses for tests
(globalThis as any).fetch = vi.fn((url: string) => {
  if (url.includes('/api/air-quality')) {
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({
        city: 'Bengaluru',
        country: 'India',
        latitude: 12.9716,
        longitude: 77.5946,
        timestamp: '2026-11-28T18:00:00',
        pollutants: {
          pm2_5: 35.0,
          pm10: 60.0,
          nitrogen_dioxide: 28.0,
          sulphur_dioxide: 12.0,
          carbon_monoxide: 750.0,
          ozone: 30.0
        },
        indian_aqi: {
          standard: 'Indian CPCB',
          aqi: 68,
          category: 'Satisfactory',
          color: '#84CC16',
          dominant_pollutant: 'PM2.5',
          health_advisory: 'Minor breathing discomfort.',
          sub_indices: { pm2_5: 68 },
          is_estimate: false
        },
        us_aqi: {
          standard: 'US EPA',
          aqi: 72,
          category: 'Moderate',
          color: '#FBBF24',
          dominant_pollutant: 'PM2.5',
          health_advisory: 'Moderate air.',
          sub_indices: { pm2_5: 72 },
          is_estimate: false
        },
        clean_air_score: {
          score: 80,
          rating: 'Good',
          color: '#84CC16',
          description: 'Clean air.'
        },
        hourly_forecast: [],
        daily_forecast: [],
        outdoor_planner: [],
        recommendations: {
          children: 'Safe to play outdoors.',
          elderly: 'Safe for walks.',
          general_adults: 'Normal routine.',
          outdoor_workers: 'Standard conditions.',
          respiratory_patients: 'Keep inhaler accessible.',
          athletes: 'Good for training.',
          mask_recommendation: 'Not required.',
          ventilation_advice: 'Keep windows open.',
          disclaimer: 'Informational only.'
        },
        data_source: 'Copernicus & CPCB',
        is_sample_data: false
      })
    });
  }
  return Promise.resolve({
    ok: true,
    json: () => Promise.resolve([])
  });
}) as any;

describe('App Root and Navigation', () => {
  it('renders brand logo and title', async () => {
    render(<App />);
    const matches = screen.getAllByText(/AirSense/i);
    expect(matches.length).toBeGreaterThan(0);
  });

  it('renders landing page hero and navigates to dashboard on click', async () => {
    render(<App />);
    expect(screen.getByText(/Breathe Smarter\./i)).toBeInTheDocument();
    const launchBtn = screen.getByRole('button', { name: /Launch Dashboard/i });
    fireEvent.click(launchBtn);
    await waitFor(() => {
      expect(screen.getByText(/Air Quality Intelligence/i)).toBeInTheDocument();
    });
  });

  it('allows toggling standards between CPCB and US EPA', async () => {
    render(<App />);
    const cpcbBtn = screen.getByText('CPCB (India)');
    const usBtn = screen.getByText('US EPA');
    expect(cpcbBtn).toBeInTheDocument();
    expect(usBtn).toBeInTheDocument();

    fireEvent.click(usBtn);
    expect(usBtn).toHaveClass('bg-emerald-500');
  });

  it('allows toggling language', async () => {
    render(<App />);
    const langBtn = screen.getByTitle('Switch Language');
    expect(langBtn).toBeInTheDocument();

    fireEvent.click(langBtn);
    // After clicking from English, it changes to Hindi mode, so switch button offers 'English'
    expect(screen.getByTitle('Switch Language')).toHaveTextContent('English');
  });
});
