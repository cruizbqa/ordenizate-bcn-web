import { screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ContactForm } from '@/components/contact/ContactForm';
import { trackEvent } from '@/lib/analytics';
import { renderWithIntl } from '@/__tests__/test-utils';

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn() }));

const mockTrackEvent = vi.mocked(trackEvent);

// Mock SITE_CONFIG
vi.mock('@/lib/constants', () => ({
    SITE_CONFIG: {
        basePath: '',
        legal: {
            owner: 'Test Owner'
        }
    }
}));

// Mock Select component to be a standard HTML select for easier testing
vi.mock('@/components/ui/Select', () => ({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    Select: ({ options, value, onChange, label, error }: any) => (
        <div>
            {label && <label htmlFor="mock-select">{label}</label>}
            <select
                id="mock-select"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                data-testid="mock-select"
            >
                <option value="">Selecciona una opción</option>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {options.map((opt: any) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
            </select>
            {error && <span>{error}</span>}
        </div>
    )
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('ContactForm Component', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockFetch.mockResolvedValue({
            ok: true,
            json: async () => ({ message: 'Success' }),
        });
    });

    it('renders all form fields', () => {
        renderWithIntl(<ContactForm />);

        expect(screen.getByLabelText(/Nombre/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Ciudad/i)).toBeInTheDocument();
        expect(screen.getByText(/Tipo de servicio/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Mensaje/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/He leído y acepto/i)).toBeInTheDocument();
    });

    it('shows "Campo obligatorio" errors when submitting empty form', async () => {
        renderWithIntl(<ContactForm />);

        const submitBtn = screen.getByRole('button', { name: /Enviar mensaje/i });
        fireEvent.click(submitBtn);

        await waitFor(() => {
            const errors = screen.getAllByText('Campo obligatorio');
            // name, email, city, service, message, privacy
            expect(errors.length).toBeGreaterThanOrEqual(5);
        });

        expect(mockTrackEvent).toHaveBeenCalledWith('contact_form_error', { error_type: 'validation' });
    });

    it('shows "Email no válido" for incorrect email format', async () => {
        renderWithIntl(<ContactForm />);

        const emailInput = screen.getByLabelText(/Email/i);
        fireEvent.change(emailInput, { target: { value: 'invalid-email', name: 'email' } });

        const submitBtn = screen.getByRole('button', { name: /Enviar mensaje/i });
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(screen.getByText('Email no válido')).toBeInTheDocument();
        });
    });

    it('submits correctly with valid data', async () => {
        renderWithIntl(<ContactForm />);

        fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Test User', name: 'name' } });
        fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'test@example.com', name: 'email' } });
        fireEvent.change(screen.getByLabelText(/Ciudad/i), { target: { value: 'Test City', name: 'city' } });
        fireEvent.change(screen.getByLabelText(/Mensaje/i), { target: { value: 'This is a test message.', name: 'message' } });

        // Use the mock select
        fireEvent.change(screen.getByTestId('mock-select'), { target: { value: 'estancias' } });

        // Consent
        fireEvent.click(screen.getByLabelText(/He leído y acepto/i));

        const submitBtn = screen.getByRole('button', { name: /Enviar mensaje/i });
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(screen.getByText(/¡Mensaje enviado correctamente!/i)).toBeInTheDocument();
        });

        expect(mockTrackEvent).toHaveBeenCalledWith('generate_lead');
        expect(JSON.stringify(mockTrackEvent.mock.calls)).not.toContain('Test User');
        expect(JSON.stringify(mockTrackEvent.mock.calls)).not.toContain('test@example.com');

        expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/api/contact'), expect.any(Object));
        expect(JSON.parse(mockFetch.mock.calls[0][1].body).locale).toBe('es');
    });

    it('handles server errors gracefully', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 429,
            json: async () => ({ code: 'RATE_LIMIT', message: 'Rate limit exceeded' }),
        });

        renderWithIntl(<ContactForm />);

        fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Test User', name: 'name' } });
        fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'test@example.com', name: 'email' } });
        fireEvent.change(screen.getByLabelText(/Ciudad/i), { target: { value: 'Test City', name: 'city' } });
        fireEvent.change(screen.getByLabelText(/Mensaje/i), { target: { value: 'Valid message', name: 'message' } });
        fireEvent.change(screen.getByTestId('mock-select'), { target: { value: 'estancias' } });
        fireEvent.click(screen.getByLabelText(/He leído y acepto/i));

        const submitBtn = screen.getByRole('button', { name: /Enviar mensaje/i });
        fireEvent.click(submitBtn);

        await waitFor(() => {
            expect(screen.getByText('Rate limit exceeded')).toBeInTheDocument();
        });

        expect(mockTrackEvent).toHaveBeenCalledWith('contact_form_error', { error_type: 'rate_limit' });
    });

    it('maps API validation errors to validation', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 400,
            json: async () => ({ code: 'VALIDATION_ERROR', message: 'Invalid input' }),
        });

        renderWithIntl(<ContactForm />);
        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Enviar mensaje/i }));

        await waitFor(() => {
            expect(screen.getByText('Invalid input')).toBeInTheDocument();
        });

        expect(mockTrackEvent).toHaveBeenCalledWith('contact_form_error', { error_type: 'validation' });
    });

    it('tracks generic server errors', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            status: 500,
            json: async () => ({ code: 'SERVER_ERROR', message: 'Error' }),
        });

        renderWithIntl(<ContactForm />);
        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Enviar mensaje/i }));

        await waitFor(() => {
            expect(screen.getByText('Error')).toBeInTheDocument();
        });

        expect(mockTrackEvent).toHaveBeenCalledWith('contact_form_error', { error_type: 'server' });
    });

    it('tracks network failures', async () => {
        mockFetch.mockRejectedValueOnce(new Error('offline'));

        renderWithIntl(<ContactForm />);
        fillValidForm();
        fireEvent.click(screen.getByRole('button', { name: /Enviar mensaje/i }));

        await waitFor(() => {
            expect(screen.getByText(/Error de conexión/i)).toBeInTheDocument();
        });

        expect(mockTrackEvent).toHaveBeenCalledWith('contact_form_error', { error_type: 'network' });
    });
});

function fillValidForm() {
    fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Test User', name: 'name' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'test@example.com', name: 'email' } });
    fireEvent.change(screen.getByLabelText(/Ciudad/i), { target: { value: 'Test City', name: 'city' } });
    fireEvent.change(screen.getByLabelText(/Mensaje/i), { target: { value: 'Valid message', name: 'message' } });
    fireEvent.change(screen.getByTestId('mock-select'), { target: { value: 'estancias' } });
    fireEvent.click(screen.getByLabelText(/He leído y acepto/i));
}
