const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => { mockStore.set(k, v); }),
}));
import { addCard, deleteCard, getCards, getOcrConsent, getPin, saveCards, setOcrConsent, setPin } from './storage';
import type { IDCard } from '../types/card';

const card = (id: string): IDCard => ({ id, type: 'ktp', name: `n${id}`, number: id, data: {}, createdAt: '2030-01-01' });
beforeEach(() => mockStore.clear());

describe('storage', () => {
  it('returns [] when nothing is stored', async () => expect(await getCards()).toEqual([]));
  it('adds cards in order and persists them', async () => {
    await addCard(card('1'));
    await addCard(card('2'));
    expect((await getCards()).map((c) => c.id)).toEqual(['1', '2']);
  });
  it('deletes only the matching card', async () => {
    await saveCards([card('1'), card('2'), card('3')]);
    await deleteCard('2');
    expect((await getCards()).map((c) => c.id)).toEqual(['1', '3']);
  });
  it('deleting a missing id is a no-op', async () => {
    await saveCards([card('1')]);
    await deleteCard('x');
    expect(await getCards()).toHaveLength(1);
  });
  it('pin round trip', async () => {
    expect(await getPin()).toBeNull();
    await setPin('123456');
    expect(await getPin()).toBe('123456');
  });
  it('ocr consent defaults to false', async () => {
    expect(await getOcrConsent()).toBe(false);
    await setOcrConsent();
    expect(await getOcrConsent()).toBe(true);
  });
});
