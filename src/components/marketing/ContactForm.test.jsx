import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ContactForm from './ContactForm';

describe('ContactForm (smoke)', () => {
  it('submits when valid data is provided', async () => {
    render(<ContactForm />);

    fireEvent.change(screen.getByPlaceholderText(/Jane Doe/i), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByPlaceholderText(/nhs.net/i), { target: { value: 'jane@nhs.net' } });
    fireEvent.change(
      screen.getByPlaceholderText(/Imperial College Healthcare NHS Trust/i),
      { target: { value: 'Imperial College Healthcare NHS Trust' } }
    );
    fireEvent.change(
      screen.getByPlaceholderText(/How can we help\?/i),
      { target: { value: 'Looking to pilot Omnia in two specialties.' } }
    );

    fireEvent.click(screen.getByRole('button', { name: /send message/i }));

    await waitFor(() =>
      expect(screen.getByText(/We'll be in touch shortly/i)).toBeInTheDocument()
    );
  });
});
