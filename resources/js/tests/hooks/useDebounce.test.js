import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '@/hooks/useDebounce';

describe('useDebounce', () => {
    it('returns initial value immediately', () => {
        const { result } = renderHook(() => useDebounce('hello', 300));
        expect(result.current).toBe('hello');
    });

    it('updates after delay', async () => {
        const { result, rerender } = renderHook(
            ({ value, delay }) => useDebounce(value, delay),
            { initialProps: { value: 'hello', delay: 200 } }
        );

        expect(result.current).toBe('hello');

        rerender({ value: 'world', delay: 200 });

        expect(result.current).toBe('hello');

        await new Promise((r) => setTimeout(r, 250));

        expect(result.current).toBe('world');
    });
});
