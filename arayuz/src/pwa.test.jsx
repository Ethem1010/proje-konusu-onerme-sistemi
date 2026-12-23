import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import YuklemeKutusu, { KAPATMA_ANAHTARI } from './bilesenler/YuklemeKutusu.jsx';
import { cihazBilgisi } from './pwa.js';

const IPHONE_SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const IPHONE_CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1';
const ANDROID_CHROME = 'Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const ANDROID_WHATSAPP = 'Mozilla/5.0 (Linux; Android 14; SM-A546B; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0 Mobile Safari/537.36 WhatsApp/2.24';
const MASAUSTU = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

describe('cihazBilgisi', () => {
  it('iPhone Safari', () => expect(cihazBilgisi(IPHONE_SAFARI)).toMatchObject({ ios: true, safari: true, uygulamaIci: false }));
  it('iPhone Chrome Safari sayılmaz', () => expect(cihazBilgisi(IPHONE_CHROME)).toMatchObject({ ios: true, safari: false }));
  it('Android Chrome', () => expect(cihazBilgisi(ANDROID_CHROME)).toMatchObject({ android: true, uygulamaIci: false }));
  it('WhatsApp içi tarayıcı', () => expect(cihazBilgisi(ANDROID_WHATSAPP)).toMatchObject({ android: true, uygulamaIci: true }));
  it('dokunmatik Mac (iPad) iOS sayılır', () => expect(cihazBilgisi('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15', true).ios).toBe(true));
});

describe('Uygulamayı yükle kutusu', () => {
  let ua;
  beforeEach(() => {
    localStorage.clear();
    ua = vi.spyOn(window.navigator, 'userAgent', 'get');
  });
  afterEach(() => ua.mockRestore());

  it('iPhone Safari: Paylaş > Ana Ekrana Ekle adımları', () => {
    ua.mockReturnValue(IPHONE_SAFARI);
    render(<YuklemeKutusu />);
    expect(screen.getByText("iPhone'a uygulama olarak ekle")).toBeInTheDocument();
    expect(screen.getByText('Ana Ekrana Ekle')).toBeInTheDocument();
    expect(screen.queryByText(/Safari/)).not.toBeInTheDocument(); // zaten Safari'de
  });

  it("iPhone Chrome: önce Safari'de açması söylenir", () => {
    ua.mockReturnValue(IPHONE_CHROME);
    render(<YuklemeKutusu />);
    expect(screen.getByText('Safari')).toBeInTheDocument();
  });

  it("WhatsApp içinden: Chrome'da açması söylenir, link kopyalanabilir", () => {
    ua.mockReturnValue(ANDROID_WHATSAPP);
    render(<YuklemeKutusu />);
    expect(screen.getByText('Uygulamayı yüklemek için tarayıcıda aç')).toBeInTheDocument();
    expect(screen.getByText(/Chrome'da aç/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Linki kopyala' })).toBeInTheDocument();
  });

  it('Android: tarayıcı yüklemeye hazır olunca tek düğme çıkar ve yükleme penceresini açar', async () => {
    ua.mockReturnValue(ANDROID_CHROME);
    render(<YuklemeKutusu />);
    expect(screen.getByText(/Ana ekrana ekle/)).toBeInTheDocument(); // olay gelmeden önce: elle ekleme yolu
    const olay = new Event('beforeinstallprompt');
    olay.prompt = vi.fn(async () => {});
    olay.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(olay);
    const dugme = await screen.findByRole('button', { name: 'Uygulamayı yükle' });
    await userEvent.click(dugme);
    expect(olay.prompt).toHaveBeenCalled();
    expect(screen.queryByRole('complementary', { name: 'Uygulamayı yükle' })).not.toBeInTheDocument();
  });

  it('bilgisayarda yükleme olayı yoksa kutu görünmez', () => {
    ua.mockReturnValue(MASAUSTU);
    const { container } = render(<YuklemeKutusu />);
    expect(container).toBeEmptyDOMElement();
  });

  it('kapatılınca bir daha görünmez', async () => {
    ua.mockReturnValue(IPHONE_SAFARI);
    const { unmount } = render(<YuklemeKutusu />);
    await userEvent.click(screen.getByRole('button', { name: 'Kapat' }));
    expect(localStorage.getItem(KAPATMA_ANAHTARI)).toBe('1');
    unmount();
    const { container } = render(<YuklemeKutusu />);
    expect(container).toBeEmptyDOMElement();
  });
});
