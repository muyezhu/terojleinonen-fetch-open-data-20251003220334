import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { useRouter } from 'next/navigation';
import VillainListClient from '../VillainListClient';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

const makeData = (names) => ({
  data: names.map((name, idx) => ({ id: idx + 1, name })),
});

const getRenderedNames = () =>
  screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent);

describe('VillainListClient.filteredVillains sorting', () => {
  it('sorts A–Z by default, and toggles to Z–A on button click', () => {
    const initialVillains = makeData(['Pennywise', 'Annie Wilkes', 'Blaine the Mono']);

    render(<VillainListClient initialVillains={initialVillains} />);

    // Default: asc (A–Z)
    expect(getRenderedNames()).toEqual([
      'Annie Wilkes',
      'Blaine the Mono',
      'Pennywise',
    ]);

    // Toggle sort to desc (Z–A)
    const sortDescButton = screen.getByRole('button', { name: /Sort by Name \(A-Z\)/i });
    fireEvent.click(sortDescButton);

    expect(getRenderedNames()).toEqual([
      'Pennywise',
      'Blaine the Mono',
      'Annie Wilkes',
    ]);
	
	// Toggle sort to asc again (A–Z)
    const sortAscButton = screen.getByRole('button', { name: /Sort by Name \(Z-A\)/i });
    fireEvent.click(sortAscButton);

    expect(getRenderedNames()).toEqual([
      'Annie Wilkes',
      'Blaine the Mono',
      'Pennywise',
    ]);
  });

  it('respects sorting after filtering via the search box', () => {
    const initialVillains = makeData(['Pennywise', 'Annie Wilkes', 'Blaine the Mono', 'Randall Flagg']);

    render(<VillainListClient initialVillains={initialVillains} />);

    // Filter by names containing 'e' (case-insensitive)
    const search = screen.getByPlaceholderText(/search villains/i);
    fireEvent.change(search, { target: { value: 'e' } });

    // Default is A–Z among filtered
    expect(getRenderedNames()).toEqual([
      'Annie Wilkes',
      'Blaine the Mono',
      'Pennywise',
    ]);

    // Toggle to Z–A
    const sortButton = screen.getByRole('button', { name: /Sort by Name \(A-Z\)/i });
    fireEvent.click(sortButton);

    expect(getRenderedNames()).toEqual([
      'Pennywise',
      'Blaine the Mono',
      'Annie Wilkes',
    ]);
  });

  it('renders empty list when no data is provided', () => {
    render(<VillainListClient initialVillains={{ data: [] }} />);
    expect(screen.queryAllByRole('heading', { level: 2 })).toHaveLength(0);
  });
});