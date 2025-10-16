import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Home from './Home';

describe('Home Page', () => {
  it('renders the main heading', () => {
    render(<Home />);
    expect(screen.getByText(/Welcome to HOPS/i)).toBeInTheDocument();
  });

  it('renders the tagline', () => {
    render(<Home />);
    expect(screen.getByText(/Hospital Operations Performance System/i)).toBeInTheDocument();
  });

  it('renders the Request Demo button', () => {
    render(<Home />);
    expect(screen.getByText(/Request Demo/i)).toBeInTheDocument();
  });

  it('renders all three feature cards', () => {
    render(<Home />);
    
    // Use getByRole to target specific headings (more specific than getByText)
    expect(screen.getByRole('heading', { name: /Performance Monitoring/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Demand Forecasting/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Job Planning/i })).toBeInTheDocument();
  });
});