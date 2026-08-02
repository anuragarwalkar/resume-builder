import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input, Textarea, Button, Divider } from '../FormControls';
import { Search } from 'lucide-react';

describe('FormControls', () => {
  describe('Input', () => {
    it('renders label and input correctly', () => {
      render(<Input id="name-input" label="Name" placeholder="Enter name" />);
      
      expect(screen.getByText('Name')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter name')).toBeInTheDocument();
    });

    it('handles typing and onChange events', async () => {
      const handleChange = vi.fn();
      render(<Input id="test-input" label="Test" onChange={handleChange} />);
      
      const input = screen.getByRole('textbox');
      await userEvent.type(input, 'hello');
      
      // userEvent.type triggers change events per character
      expect(handleChange).toHaveBeenCalled();
    });
  });

  describe('Textarea', () => {
    it('renders label and textarea correctly', () => {
      render(<Textarea label="Description" placeholder="Enter description" />);
      
      expect(screen.getByText('Description')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('Enter description')).toBeInTheDocument();
    });

    it('handles typing and onChange events', async () => {
      const handleChange = vi.fn();
      render(<Textarea label="Notes" onChange={handleChange} />);
      
      const textarea = screen.getByRole('textbox');
      await userEvent.type(textarea, 'abc');
      
      expect(handleChange).toHaveBeenCalled();
    });
  });

  describe('Button', () => {
    it('renders children correctly', () => {
      render(<Button>Click Me</Button>);
      expect(screen.getByRole('button', { name: 'Click Me' })).toBeInTheDocument();
    });

    it('handles click events', async () => {
      const handleClick = vi.fn();
      render(<Button onClick={handleClick}>Submit</Button>);
      
      const button = screen.getByRole('button', { name: 'Submit' });
      await userEvent.click(button);
      
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('renders variants correctly', () => {
      const { rerender } = render(<Button variant="primary">Primary</Button>);
      expect(screen.getByRole('button', { name: 'Primary' })).toHaveClass('bg-indigo-600');
      
      rerender(<Button variant="ghost">Ghost</Button>);
      expect(screen.getByRole('button', { name: 'Ghost' })).toHaveClass('bg-transparent');
      
      rerender(<Button variant="danger">Danger</Button>);
      expect(screen.getByRole('button', { name: 'Danger' })).toHaveClass('bg-red-600/20');
    });

    it('renders disabled state', async () => {
      const handleClick = vi.fn();
      render(<Button disabled onClick={handleClick}>Disabled</Button>);
      
      const button = screen.getByRole('button', { name: 'Disabled' });
      expect(button).toBeDisabled();
      
      await userEvent.click(button);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('Divider', () => {
    it('renders correctly', () => {
      const { container } = render(<Divider label="OR" />);
      expect(screen.getByText('OR')).toBeInTheDocument();
      expect(container.firstChild).toHaveClass('flex items-center gap-3 my-2');
    });
  });
});
