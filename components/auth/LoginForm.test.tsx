import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, jest, beforeEach } from '@jest/globals';
import LoginForm from './LoginForm';
import authService from '../../services/authService';

jest.mock('../../services/authService');

const mockedAuthService = authService as jest.Mocked<typeof authService>;

describe('LoginForm', () => {
  const onSwitchToRegister = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const setup = () => render(<LoginForm onSwitchToRegister={onSwitchToRegister} />);

  it('renders correctly', () => {
    setup();
    expect(screen.getByLabelText('Email')).not.toBeNull();
    expect(screen.getByLabelText('Password')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Sign In' })).not.toBeNull();
  });

  it('allows user to type in email and password', async () => {
    setup();
    const emailInput = screen.getByLabelText('Email') as HTMLInputElement;
    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;

    await userEvent.type(emailInput, 'test@example.com');
    await userEvent.type(passwordInput, 'password123');

    expect(emailInput.value).toBe('test@example.com');
    expect(passwordInput.value).toBe('password123');
  });

  it('calls authService.signIn on submit and shows loading state', async () => {
    mockedAuthService.signIn.mockResolvedValue({} as any);
    setup();

    await userEvent.type(screen.getByLabelText('Email'), 'test@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'password123');

    const signInButton = screen.getByRole('button', { name: 'Sign In' });
    fireEvent.click(signInButton);
    
    expect((screen.getByRole('button', { name: 'Signing In...' }) as HTMLButtonElement).disabled).toBe(true);
    
    await waitFor(() => {
      expect(mockedAuthService.signIn).toHaveBeenCalledWith('test@example.com', 'password123');
    });
  });

  it('shows an error message if signIn fails', async () => {
    const errorMessage = 'Invalid credentials';
    mockedAuthService.signIn.mockRejectedValue(new Error(errorMessage));
    setup();

    await userEvent.type(screen.getByLabelText('Email'), 'test@example.com');
    await userEvent.type(screen.getByLabelText('Password'), 'wrongpassword');
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    const error = await screen.findByText(errorMessage);
    expect(error).not.toBeNull();
    expect(error.textContent).toBe(errorMessage);
  });

  it('calls onSwitchToRegister when register button is clicked', () => {
    setup();
    const registerButton = screen.getByRole('button', { name: 'Register' });
    fireEvent.click(registerButton);
    expect(onSwitchToRegister).toHaveBeenCalledTimes(1);
  });
});
