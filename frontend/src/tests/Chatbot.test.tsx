import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChatbotPage } from '../pages/ChatbotPage';
import { AirSenseProvider } from '../context/AirSenseContext';
import { LanguageProvider } from '../context/LanguageContext';

describe('ChatbotPage Component', () => {
  it('renders assistant title and suggested questions', () => {
    render(
      <LanguageProvider>
        <AirSenseProvider>
          <ChatbotPage />
        </AirSenseProvider>
      </LanguageProvider>
    );

    expect(screen.getByText('AirSense Assistant')).toBeInTheDocument();
    expect(screen.getByText('Is it safe to go jogging today?')).toBeInTheDocument();
  });

  it('allows typing into the chat input', () => {
    render(
      <LanguageProvider>
        <AirSenseProvider>
          <ChatbotPage />
        </AirSenseProvider>
      </LanguageProvider>
    );

    const input = screen.getByPlaceholderText(/Ask about AQI, jogging safety/i) as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'Why is PM2.5 dangerous?' } });
    expect(input.value).toBe('Why is PM2.5 dangerous?');
  });
});
