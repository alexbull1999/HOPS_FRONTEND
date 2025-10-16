import { describe, it } from 'vitest';
import { render } from '@testing-library/react';
import Testimonials from './Testimonials';

describe('Testimonials (smoke)', () => {
  it('renders without crashing', () => {
    render(<Testimonials />);
  });
});
