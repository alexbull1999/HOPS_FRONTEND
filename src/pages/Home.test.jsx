import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Home from './Home';

describe('Home Page (smoke)', () => {
  it('renders without crashing and shows top navigation', () => {
    render(<Home />);
    expect(screen.getByRole('navigation')).toBeInTheDocument();
  });
});