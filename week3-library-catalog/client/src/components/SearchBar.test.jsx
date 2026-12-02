import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, act } from '@testing-library/react';
import SearchBar from './SearchBar.jsx';

describe('SearchBar', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { cleanup(); vi.clearAllTimers(); vi.useRealTimers(); });

  it('waits for the debounce delay before reporting the query', () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} delay={400} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'hobbit' } });
    expect(onSearch).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(399));
    expect(onSearch).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onSearch).toHaveBeenCalledWith('hobbit');
  });

  it('cancels the previous timer when the user keeps typing', () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} delay={400} />);
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'hob' } });
    act(() => vi.advanceTimersByTime(300));
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'hobbit' } });
    act(() => vi.advanceTimersByTime(399));
    expect(onSearch).not.toHaveBeenCalledWith('hob');
    act(() => vi.advanceTimersByTime(1));
    expect(onSearch).toHaveBeenCalledWith('hobbit');
    expect(onSearch).not.toHaveBeenCalledWith('hob');
  });
});
