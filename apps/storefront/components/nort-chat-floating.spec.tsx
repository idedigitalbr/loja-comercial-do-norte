/**
 * @vitest-environment jsdom
 */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NortChatFloating } from './nort-chat-floating';
import { generateTicketTitle, groupTicketsChronologically, TicketEvent } from '../lib/nort-tickets';

const mockStartTour = vi.fn();
vi.mock('./tour', () => ({
  useNortTour: () => ({
    startTour: mockStartTour,
  }),
}));

vi.mock('next/image', () => ({
  default: ({ fill, priority, unoptimized, ...props }: any) => <img {...props} />,
}));

function openGeneralChat() {
  fireEvent.click(screen.getByRole('button', { name: /pedir orçamento/i }));
  fireEvent.click(screen.getByRole('button', { name: /quero outras informações/i }));
}

describe('NortChatFloating Component (WhatsApp Conversational Guided Chat & Modern Service Hub)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    document.cookie = 'cn_nort_visitor_id=; max-age=0; path=/';
    document.cookie = 'cn_user_location=; max-age=0; path=/';
    vi.unstubAllGlobals();
    document.cookie = 'cn_user_location=; max-age=0; path=/';
    vi.unstubAllGlobals();
    window.open = vi.fn();
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.cookie = 'cn_nort_visitor_id=; max-age=0; path=/';
    vi.useRealTimers();
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  });

  it('recupera CRM somente com token salvo e envia o token no header de autorização', async () => {
    window.localStorage.setItem(
      'cn_nort_chat_session_v1',
      JSON.stringify({ publicId: 'lead-known', sessionToken: 'signed-token' }),
    );
    render(<NortChatFloating />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/v1/crm/leads/session?publicId=lead-known',
      { headers: { Authorization: 'Bearer signed-token' } },
    );
  });

  it('inicia com o botão flutuante sólido e o balão de prévia oculto até o timer de 15s', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    const toggleBtn = screen.getByRole('button', {
      name: /pedir orçamento/i,
    });
    expect(toggleBtn).toBeDefined();
    expect(toggleBtn.getAttribute('data-expanded')).toBe('false');

    expect(
      screen.queryByText(/oi! precisa de ajuda com cotação ou produtos\? fala comigo!/i)
    ).toBeNull();

    act(() => {
      vi.advanceTimersByTime(15000);
      vi.advanceTimersByTime(2000);
    });

    expect(
      screen.getByText(/oi! precisa de ajuda com cotação ou produtos\? fala comigo!/i)
    ).toBeDefined();
  });

  it('expande o botão em intervalos de 30 segundos', () => {
    vi.useFakeTimers();
    render(<NortChatFloating />);
    const button = screen.getByRole('button', { name: /pedir orçamento/i });
    expect(button.getAttribute('data-expanded')).toBe('false');
    act(() => { vi.advanceTimersByTime(30000); });
    expect(button.getAttribute('data-expanded')).toBe('true');
    act(() => { vi.advanceTimersByTime(4000); });
    expect(button.getAttribute('data-expanded')).toBe('false');
    act(() => { vi.advanceTimersByTime(26000); });
    expect(button.getAttribute('data-expanded')).toBe('true');
  });

  it('abre o formulário e direciona a mensagem preenchida ao Atacado Norte', () => {
    render(<NortChatFloating whatsapp="5591983440880" />);

    fireEvent.click(screen.getByRole('button', { name: /pedir orçamento/i }));
    expect(screen.getByRole('dialog', { name: 'Fale com um vendedor (Atacado)' })).toBeDefined();
    expect(screen.getByRole('form', { name: /orçamento com o atacado norte/i })).toBeDefined();
    expect(screen.getByRole('button', { name: /quero outras informações/i })).toBeDefined();
    expect(screen.queryByRole('status', { name: /nort está digitando/i })).toBeNull();

    fireEvent.change(screen.getByLabelText('Nome'), { target: { value: 'João & Maria' } });
    fireEvent.change(screen.getByLabelText('Seu WhatsApp'), { target: { value: '91911112222' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar no WhatsApp' }));

    const destination = new URL(vi.mocked(window.open).mock.calls[0][0] as string);
    expect(destination.origin + destination.pathname).toBe('https://api.whatsapp.com/send/');
    expect(destination.searchParams.get('phone')).toBe('5591984965139');
    expect(destination.searchParams.get('text')).toBe(
      'Olá! Meu nome é João & Maria. Vim pelo site (página inicial) e quero um orçamento.',
    );
  });

  it('permite dispensar o balão de prévia clicando no X do aviso', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    act(() => {
      vi.advanceTimersByTime(15000);
      vi.advanceTimersByTime(2000);
    });

    const dismissBtn = screen.getByRole('button', {
      name: /dispensar aviso do norti/i,
    });
    fireEvent.click(dismissBtn);

    expect(
      screen.queryByText(/oi! precisa de ajuda com cotação ou produtos\? fala comigo!/i)
    ).toBeNull();
  });

  it('ao abrir o chat: renderiza janela centralizada, botão flutuante externo (X), remove barra inferior e simula digitação lenta etapa por etapa', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    const toggleBtn = screen.getByRole('button', {
      name: /pedir orçamento/i,
    });
    fireEvent.click(toggleBtn);
    fireEvent.click(screen.getByRole('button', { name: /quero outras informações/i }));

    const dialog = screen.getByRole('dialog', {
      name: /chat de atendimento com o mascote norti/i,
    });
    expect(dialog).toBeDefined();

    // Botão flutuante externo posicionado do lado de fora à direita, sem sobrepor o cabeçalho nem o ícone de configurações
    const closeBtn = screen.getByRole('button', { name: /fechar chat do norti/i });
    expect(closeBtn).toBeDefined();
    expect(closeBtn.className).toContain('left-[calc(100%+12px)]');
    expect(closeBtn.className).toContain('sm:left-[calc(100%+16px)]');

    // Garante que a barra inferior do Anexo 1 foi completamente removida
    expect(screen.queryByText(/informe seu nome e whatsapp acima para iniciar/i)).toBeNull();

    // Backdrop 95% escuro e scroll lock ativos
    const backdrop = screen.getByTestId('nort-chat-backdrop');
    expect(backdrop).toBeDefined();
    expect(backdrop.className).toContain('bg-[#000000]/95');
    expect(document.body.style.overflow).toBe('hidden');

    // Etapa 1: Indicador de digitação aparece antes da 1ª mensagem
    act(() => {
      vi.advanceTimersByTime(250);
    });
    expect(screen.getByText('digitando...')).toBeDefined();
    expect(screen.getByRole('status', { name: /nort está digitando/i })).toBeDefined();
    expect(
      screen.queryByText(/olá! 👋 eu sou o nort, assistente virtual da comercial do norte!/i)
    ).toBeNull();

    // Avança tempo de escrita da 1ª mensagem (~2.2s) -> 1ª mensagem aparece por completo e a 2ª ainda NÃO apareceu
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(
      screen.getByText(/olá! 👋 eu sou o nort, assistente virtual da comercial do norte!/i)
    ).toBeDefined();
    expect(
      screen.queryByText(/para começar, me conta: qual é o seu nome e número do whatsapp\?/i)
    ).toBeNull();

    // Etapa 2: Após pausa natural de respiração (750ms), o indicador de digitação aparece para a 2ª mensagem
    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(screen.getByText('digitando...')).toBeDefined();
    expect(screen.getByRole('status', { name: /nort está digitando/i })).toBeDefined();

    // Avança tempo de escrita da 2ª mensagem (~2.2s) -> 2ª mensagem aparece, mas o formulário ainda aguarda seu ciclo de digitação
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(
      screen.getByText(/para começar, me conta: qual é o seu nome e número do whatsapp\?/i)
    ).toBeDefined();
    expect(screen.queryByPlaceholderText('Como posso te chamar?')).toBeNull();

    // Etapa 3: Indicador de digitação aparece antes do formulário e depois exibe o formulário limpo
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByRole('status', { name: /nort está digitando/i })).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(2200);
    });
    expect(screen.getByText('online')).toBeDefined();
    expect(screen.queryByRole('status', { name: /nort está digitando/i })).toBeNull();
    expect(screen.getByPlaceholderText('Como posso te chamar?')).toBeDefined();
    expect(screen.getByPlaceholderText('(91) 99999-9999')).toBeDefined();
  });

  it('conduz o fluxo completo passo a passo com pausas humanas de digitação e só exibe as opções de serviço após escolher a unidade', async () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    // Conclui a sequência inicial completa (Msg 1 + Msg 2 + Card do formulário)
    act(() => {
      vi.advanceTimersByTime(11000);
    });

    const continueBtn = screen.getByRole('button', { name: /continuar no chat/i });

    // Validação de campos obrigatórios
    fireEvent.click(continueBtn);
    expect(screen.getByRole('alert').textContent).toMatch(/informe seu nome/i);

    const nameInput = screen.getByPlaceholderText('Como posso te chamar?');
    const phoneInput = screen.getByPlaceholderText('(91) 99999-9999');

    fireEvent.change(nameInput, { target: { value: 'Carlos Mendes' } });
    fireEvent.change(phoneInput, { target: { value: '91988776655' } });
    expect((phoneInput as HTMLInputElement).value).toBe('(91) 98877-6655');

    // Envia identificação
    fireEvent.click(continueBtn);

    // Mensagem do usuário entra no chat e Nort começa a digitar lentamente
    expect(screen.getAllByText(/carlos mendes/i).length).toBeGreaterThanOrEqual(1);
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText('digitando...')).toBeDefined();

    // Avança digitação das mensagens da etapa de unidade + liberação dos botões
    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(screen.getByText('online')).toBeDefined();
    expect(screen.getByText(/prazer, carlos mendes! 😊/i)).toBeDefined();
    expect(
      screen.getByText(
        /agora me diz: em qual unidade da comercial do norte você gostaria de ser atendido\?/i
      )
    ).toBeDefined();
    expect(screen.getByText(/📍 encontrar a mais próxima de mim/i)).toBeDefined();
    expect(screen.getByText(/🏬 escolher uma unidade/i)).toBeDefined();

    // Escolhe "Escolher uma unidade"
    fireEvent.click(screen.getByText(/🏬 escolher uma unidade/i));
    act(() => {
      vi.advanceTimersByTime(7000);
    });

    expect(screen.getByText(/selecione a unidade comercial do norte:/i)).toBeDefined();
    expect(screen.getByText(/unidade são brás \(matriz\)/i)).toBeDefined();

    // Confirma a unidade selecionada
    fireEvent.click(screen.getByRole('button', { name: /confirmar unidade selecionada/i }));
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText('digitando...')).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Etapa 3: aparecem as 3 categorias organizadas estilo sanfona (Atendimento, Produtos, Site)
    expect(screen.getByText(/perfeito, carlos mendes! 💙/i)).toBeDefined();
    expect(screen.getByText(/agora me conta, como posso te ajudar hoje\?/i)).toBeDefined();
    expect(screen.getByText(/atendimento & setores/i)).toBeDefined();
    expect(screen.getByText(/produtos & cotação/i)).toBeDefined();
    expect(screen.getByText(/site \/ loja virtual/i)).toBeDefined();

    // Clica na categoria "Produtos & Cotação" para expandir a sanfona
    fireEvent.click(screen.getByText(/produtos & cotação/i));
    expect(screen.getByText(/quero solicitar uma cotação de produtos/i)).toBeDefined();
    expect(screen.getByText(/como faço para consultar produtos no catálogo\?/i)).toBeDefined();
    expect(screen.getByText(/não consigo adicionar itens à cotação/i)).toBeDefined();
    expect(screen.getByText(/preciso tirar dúvidas de faturamento e pagamento/i)).toBeDefined();

    // Seleciona "Quero solicitar uma cotação de produtos" -> registra lead no CRM e abre WhatsApp
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ publicId: 'lead-server-id', sessionToken: 'signed-session-token' }),
    } as Response);
    fireEvent.click(screen.getByText(/quero solicitar uma cotação de produtos/i));
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/v1/crm/leads',
      expect.objectContaining({ method: 'POST' })
    );
    const storedSession = JSON.parse(window.localStorage.getItem('cn_nort_chat_session_v1') || '{}');
    expect(storedSession).toMatchObject({ publicId: 'lead-server-id', sessionToken: 'signed-session-token' });
    expect(document.cookie).not.toContain('signed-session-token');
    expect(window.open).toHaveBeenCalledWith(
      expect.stringContaining('https://wa.me/5591983440880?text='),
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('detecta automaticamente a região por IP/cabeçalho (estilo Magazine Luiza) e oferece seleção inteligente de bairro sem chute de endereço', async () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    fireEvent.change(screen.getByPlaceholderText('Como posso te chamar?'), {
      target: { value: 'Maria' },
    });
    fireEvent.change(screen.getByPlaceholderText('(91) 99999-9999'), {
      target: { value: '91981112222' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    await act(async () => {
      fireEvent.click(screen.getByText(/📍 encontrar a mais próxima de mim/i));
      await Promise.resolve();
    });

    // Avança o delay de verificação e a digitação completa da resposta inteligente sem chute
    act(() => {
      vi.advanceTimersByTime(12000);
    });

    expect(
      screen.getByText(/identifiquei que você está na região de belém\/pa/i)
    ).toBeDefined();
    expect(screen.getByRole('button', { name: /^📍 pedreira$/i })).toBeDefined();
    expect(screen.getByText(/📍 outro bairro \(digite o nome do bairro ou cep\)/i)).toBeDefined();

    // Clica em "Outro bairro (digite o nome do bairro ou CEP)" para testar a busca por bairro ou CEP
    fireEvent.click(screen.getByText(/📍 outro bairro \(digite o nome do bairro ou cep\)/i));

    const cepField = screen.getByPlaceholderText(/informe seu cep/i);
    expect(cepField).toBeDefined();

    fireEvent.change(cepField, { target: { value: '66093005' } });

    fireEvent.click(screen.getByRole('button', { name: /localizar unidade mais próxima/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(screen.getByText(/identifiquei a unidade são brás/i)).toBeDefined();
  });

  it('quando o usuário está na Pedreira e clica no atalho do bairro, direciona imediatamente para a Unidade Mauriti (Pedreira)', async () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    fireEvent.change(screen.getByPlaceholderText('Como posso te chamar?'), {
      target: { value: 'João da Pedreira' },
    });
    fireEvent.change(screen.getByPlaceholderText('(91) 99999-9999'), {
      target: { value: '91988887777' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    await act(async () => {
      fireEvent.click(screen.getByText(/📍 encontrar a mais próxima de mim/i));
      await Promise.resolve();
    });

    act(() => {
      vi.advanceTimersByTime(12000);
    });

    // Clica no botão do bairro Pedreira (Tv. Mauriti)
    const pedreiraBtn = screen.getByRole('button', { name: /^📍 pedreira$/i });
    expect(pedreiraBtn).toBeDefined();
    fireEvent.click(pedreiraBtn);

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(
      screen.getByText(/a nossa loja física mais próxima de você é a unidade mauriti \(pedreira\)/i)
    ).toBeDefined();
  });

  it('permite digitar o nome de outro bairro (ex: Marco) no campo de texto e direciona para a filial mais próxima', async () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    fireEvent.change(screen.getByPlaceholderText('Como posso te chamar?'), {
      target: { value: 'Clara' },
    });
    fireEvent.change(screen.getByPlaceholderText('(91) 99999-9999'), {
      target: { value: '91988112233' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    await act(async () => {
      fireEvent.click(screen.getByText(/📍 encontrar a mais próxima de mim/i));
      await Promise.resolve();
    });

    act(() => {
      vi.advanceTimersByTime(12000);
    });

    fireEvent.click(screen.getByText(/📍 outro bairro \(digite o nome do bairro ou cep\)/i));

    const inputField = screen.getByPlaceholderText(/informe seu cep/i);
    fireEvent.change(inputField, { target: { value: 'Marco' } });

    fireEvent.click(screen.getByRole('button', { name: /localizar unidade mais próxima/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(
      screen.getByText(/identifiquei a unidade são brás/i)
    ).toBeDefined();
  });

  it('quando o GPS do dispositivo é concedido e localiza a Pedreira, calcula a distância real e sugere a Unidade Mauriti (Pedreira)', async () => {
    vi.useFakeTimers();

    const mockGeolocation = {
      getCurrentPosition: vi.fn().mockImplementation((success) => {
        success({
          coords: {
            latitude: -1.4276,
            longitude: -48.473,
            accuracy: 10,
          },
        });
      }),
    };
    vi.stubGlobal('navigator', {
      ...window.navigator,
      geolocation: mockGeolocation,
    });

    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    fireEvent.change(screen.getByPlaceholderText('Como posso te chamar?'), {
      target: { value: 'Marcos' },
    });
    fireEvent.change(screen.getByPlaceholderText('(91) 99999-9999'), {
      target: { value: '91987654321' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    await act(async () => {
      fireEvent.click(screen.getByText(/📍 encontrar a mais próxima de mim/i));
      await Promise.resolve();
    });

    act(() => {
      vi.advanceTimersByTime(12000);
    });

    expect(
      screen.getByText(/você está em: 📍 pedreira \(belém\)\?/i)
    ).toBeDefined();
    expect(screen.getByText(/✅ sim, estou em pedreira/i)).toBeDefined();
    expect(screen.getByText(/📍 não, estou em outro bairro/i)).toBeDefined();

    fireEvent.click(screen.getByText(/✅ sim, estou em pedreira/i));

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(
      screen.getByText(/então a unidade mais próxima para o seu atendimento é a comercial do norte — filial mauriti pedreira/i)
    ).toBeDefined();

    vi.unstubAllGlobals();
  });

  it('persiste a conversa no navegador (F5 / reload) com boas-vindas limpas e opções de continuar conversa anterior ou iniciar novo atendimento', () => {
    vi.useFakeTimers();
    const { unmount } = render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    fireEvent.change(screen.getByPlaceholderText('Como posso te chamar?'), {
      target: { value: 'Roberto' },
    });
    fireEvent.change(screen.getByPlaceholderText('(91) 99999-9999'), {
      target: { value: '91992223333' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(screen.getByText(/prazer, roberto! 😊/i)).toBeDefined();

    // Simula F5 / recarregamento da página desmontando e montando novamente
    unmount();

    render(<NortChatFloating whatsapp="5591983440880" />);
    openGeneralChat();

    // Ao reabrir após F5, o Nort cumprimenta calorosamente pelo nome com tela limpa
    act(() => {
      vi.advanceTimersByTime(12000);
    });

    expect(screen.getByText(/oi, roberto! 👋 bem-vindo\(a\) de volta!/i)).toBeDefined();
    expect(screen.getByText(/como posso te ajudar agora\?/i)).toBeDefined();
    expect(screen.queryByPlaceholderText('Como posso te chamar?')).toBeNull();

    // Apresenta as duas opções de UX limpa
    const resumeBtn = screen.getByText(/💬 continuar conversa anterior/i);
    const newChatBtn = screen.getByText(/🆕 iniciar novo atendimento/i);
    expect(resumeBtn).toBeDefined();
    expect(newChatBtn).toBeDefined();

    // Clica em "Continuar conversa anterior" e restaura os balões
    fireEvent.click(resumeBtn);
    expect(screen.getByText(/prazer, roberto! 😊/i)).toBeDefined();
  });

  it('permite ao visitante alterar seus dados (nome e WhatsApp) sem duplicar lead no CRM', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    fireEvent.change(screen.getByPlaceholderText('Como posso te chamar?'), {
      target: { value: 'Lucas' },
    });
    fireEvent.change(screen.getByPlaceholderText('(91) 99999-9999'), {
      target: { value: '91988112233' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Escolhe uma loja
    fireEvent.click(screen.getByText(/🏬 escolher uma unidade/i));
    act(() => {
      vi.advanceTimersByTime(7000);
    });

    fireEvent.click(screen.getByRole('button', { name: /confirmar unidade selecionada/i }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Na etapa de serviços, expande a categoria "Site / Loja Virtual" e clica em "Alterar meus dados"
    fireEvent.click(screen.getByText(/site \/ loja virtual/i));
    const editBtn = screen.getByText(/alterar meus dados/i);
    expect(editBtn).toBeDefined();
    fireEvent.click(editBtn);

    const editNameInput = screen.getByLabelText(/seu nome/i);
    const editPhoneInput = screen.getByLabelText(/whatsapp/i);
    expect((editNameInput as HTMLInputElement).value).toBe('Lucas');

    // Modifica o nome para "Lucas Rocha" e salva
    fireEvent.change(editNameInput, { target: { value: 'Lucas Rocha' } });
    fireEvent.click(screen.getByRole('button', { name: /salvar alterações/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(screen.getByText(/prontinho, lucas rocha! seus dados foram atualizados/i)).toBeDefined();
  });

  it('fecha o chat e destrava o scroll da página ao pressionar Escape', () => {
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();
    expect(document.body.style.overflow).toBe('hidden');

    fireEvent.keyDown(window, { key: 'Escape' });

    expect(
      screen.queryByRole('dialog', {
        name: /chat de atendimento com o mascote norti/i,
      })
    ).toBeNull();
    expect(document.body.style.overflow).toBe('');
  });

  it('permite reiniciar o atendimento a partir da sidebar de configurações (Novo atendimento) com arquivamento do ticket anterior', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();
    act(() => {
      vi.advanceTimersByTime(11000);
    });

    // Abre a sidebar de configurações pelo único botão do cabeçalho
    const settingsBtn = screen.getByRole('button', { name: /configurações e atendimentos/i });
    fireEvent.click(settingsBtn);

    // Clica em "Novo atendimento"
    fireEvent.click(screen.getByText(/novo atendimento/i));

    // Na tela de confirmação, clica em "Confirmar e iniciar novo"
    const confirmBtn = screen.getByRole('button', { name: /confirmar e iniciar novo/i });
    fireEvent.click(confirmBtn);

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    expect(
      screen.getByText(
        /olá! 👋 eu sou o nort, assistente virtual da comercial do norte!/i
      )
    ).toBeDefined();
  });

  it('organiza as opções em sanfona/accordion (Atendimento, Produtos, Site), permitindo expandir e colapsar cada categoria', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    fireEvent.change(screen.getByPlaceholderText('Como posso te chamar?'), {
      target: { value: 'Helena' },
    });
    fireEvent.change(screen.getByPlaceholderText('(91) 99999-9999'), {
      target: { value: '91985554433' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Escolhe uma loja
    fireEvent.click(screen.getByText(/🏬 escolher uma unidade/i));
    act(() => {
      vi.advanceTimersByTime(7000);
    });

    fireEvent.click(screen.getByRole('button', { name: /confirmar unidade selecionada/i }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Inicialmente os subitens das categorias estão colapsados
    expect(screen.queryByText(/quero falar com o setor jurídico/i)).toBeNull();
    expect(screen.queryByText(/quero ajuda para mudar meu cep de entrega/i)).toBeNull();

    // Expande a categoria "Atendimento & Setores"
    fireEvent.click(screen.getByText(/atendimento & setores/i));
    expect(screen.getByText(/quero falar com um atendente humano \(whatsapp\)/i)).toBeDefined();
    expect(screen.getByText(/quero falar com o setor jurídico \(whatsapp\)/i)).toBeDefined();
    expect(screen.getByText(/quero falar com vendas no whatsapp/i)).toBeDefined();
    expect(screen.getByText(/ver endereço e horários de funcionamento/i)).toBeDefined();

    // Clica novamente na mesma categoria -> colapsa os subitens
    fireEvent.click(screen.getByText(/atendimento & setores/i));
    expect(screen.queryByText(/quero falar com o setor jurídico \(whatsapp\)/i)).toBeNull();

    // Expande a categoria "Site / Loja Virtual"
    fireEvent.click(screen.getByText(/site \/ loja virtual/i));
    expect(screen.getByText(/quero ajuda para mudar meu cep de entrega/i)).toBeDefined();
    expect(screen.getByText(/esqueci meu login e senha \(como recuperar\)/i)).toBeDefined();
    expect(screen.getByText(/fazer tour guiado interativo pela loja/i)).toBeDefined();

    // Ao clicar em "Quero ajuda para mudar meu CEP de entrega", o Nort responde e abre o campo de CEP
    fireEvent.click(screen.getByText(/quero ajuda para mudar meu CEP de entrega/i));
    act(() => {
      vi.advanceTimersByTime(12000);
    });

    expect(screen.getByPlaceholderText(/informe seu cep/i)).toBeDefined();
  });

  it('simplifica o cabeçalho exibindo exclusivamente "Nort", selo verificado e botão de configurações', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();

    const dialog = screen.getByRole('dialog', {
      name: /chat de atendimento com o mascote norti/i,
    });
    expect(dialog).toBeDefined();

    // Nome principal exclusivo "Nort"
    expect(screen.getByRole('heading', { level: 2, name: 'Nort' })).toBeDefined();
    expect(screen.getByLabelText('Conta comercial verificada')).toBeDefined();

    // Botão de configurações no canto superior direito
    const settingsBtn = screen.getByRole('button', { name: /configurações e atendimentos/i });
    expect(settingsBtn).toBeDefined();
  });

  it('navega por todas as 4 seções da sidebar: menu, histórico com busca, meus dados e ajuda/suporte', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    openGeneralChat();
    act(() => {
      vi.advanceTimersByTime(11000);
    });

    // Abre a sidebar
    fireEvent.click(screen.getByRole('button', { name: /configurações e atendimentos/i }));

    // View 1: Menu com as 4 opções
    expect(screen.getByText(/novo atendimento/i)).toBeDefined();
    expect(screen.getByText(/histórico de atendimentos/i)).toBeDefined();
    expect(screen.getByText(/meus dados/i)).toBeDefined();
    expect(screen.getByText(/ajuda e suporte/i)).toBeDefined();

    // Navega para Histórico de Atendimentos
    fireEvent.click(screen.getByText(/histórico de atendimentos/i));
    expect(screen.getByPlaceholderText(/buscar por título, ticket ou loja\.\.\./i)).toBeDefined();

    // Volta ao Menu
    fireEvent.click(screen.getByRole('button', { name: /^voltar$/i }));
    expect(screen.getByText(/novo atendimento/i)).toBeDefined();

    // Navega para Meus Dados
    fireEvent.click(screen.getByText(/meus dados/i));
    expect(screen.getByLabelText(/seu nome completo/i)).toBeDefined();
    expect(screen.getByLabelText(/número do whatsapp/i)).toBeDefined();

    // Volta ao Menu
    fireEvent.click(screen.getByRole('button', { name: /^voltar$/i }));

    // Navega para Ajuda e Suporte
    fireEvent.click(screen.getByText(/ajuda e suporte/i));
    expect(screen.getByText(/central comercial do norte/i)).toBeDefined();
    expect(screen.getByText(/fazer tour guiado na loja/i)).toBeDefined();

    // Fecha a sidebar
    fireEvent.click(screen.getByRole('button', { name: /fechar configurações/i }));
  });

  it('gera títulos determinísticos sem IA e agrupa tickets cronologicamente (lib nort-tickets)', () => {
    const events: TicketEvent[] = [
      {
        id: 'ev-1',
        ticketId: '#000101',
        timestamp: Date.now() - 5000,
        timeFormatted: '10:00',
        type: 'start',
        actionText: 'Atendimento iniciado',
      },
      {
        id: 'ev-2',
        ticketId: '#000101',
        timestamp: Date.now(),
        timeFormatted: '10:02',
        type: 'select_service',
        actionText: 'Quero solicitar uma cotação de produtos',
        details: 'Lista de cotação',
      },
    ];

    const generated = generateTicketTitle(events);
    expect(generated.title).toBe('Solicitação de cotação de produtos');
    expect(generated.category).toBe('Produtos & Cotação');

    const grouped = groupTicketsChronologically([
      {
        id: '#000101',
        numericId: 101,
        customerName: 'Cliente Teste',
        customerPhone: '(91) 98888-7777',
        storeId: 'matriz',
        storeName: 'Unidade São Brás',
        title: generated.title,
        category: generated.category,
        status: 'in_progress',
        step: 'SERVICE',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        messages: [],
        events,
        origin: 'chat-nort-site',
      },
    ]);

    expect(grouped['Hoje'].length).toBe(1);
    expect(grouped['Hoje'][0].id).toBe('#000101');
  });

  it('não exibe botão de tour na etapa de identificação e permite iniciar via menu de serviços (Site / Loja Virtual)', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    // Abre o chat
    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    // Não deve existir botão avulso de tour na identificação (abaixo do formulário)
    expect(screen.queryByText(/fazer tour guiado pela loja/i)).toBeNull();

    // Preenche identificação normal
    fireEvent.change(screen.getByLabelText(/seu nome/i), { target: { value: 'João' } });
    fireEvent.change(screen.getByLabelText(/whatsapp/i), { target: { value: '91988887777' } });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Escolhe unidade
    fireEvent.click(screen.getByText(/🏬 escolher uma unidade/i));
    act(() => {
      vi.advanceTimersByTime(7000);
    });
    fireEvent.click(screen.getByRole('button', { name: /confirmar unidade selecionada/i }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Expande Site / Loja Virtual e clica no tour
    fireEvent.click(screen.getByText(/site \/ loja virtual/i));
    const tourBtn = screen.getByText(/fazer tour guiado interativo pela loja/i);
    expect(tourBtn).toBeDefined();

    fireEvent.click(tourBtn);

    expect(mockStartTour).toHaveBeenCalled();
  });

  it('permite iniciar o tour guiado na sidebar através da opção Fazer Tour Guiado na Loja', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    // Abre o chat
    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    // Abre a sidebar
    fireEvent.click(screen.getByRole('button', { name: /configurações e atendimentos/i }));

    // Navega para Ajuda e Suporte
    fireEvent.click(screen.getByText(/ajuda e suporte/i));

    const tourBtn = screen.getByRole('button', { name: /fazer tour guiado na loja/i });
    expect(tourBtn).toBeDefined();

    fireEvent.click(tourBtn);

    expect(mockStartTour).toHaveBeenCalled();
  });

  it('renderiza opção discreta de tour interativo acima do aviso de privacidade no topo do chat', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    // Abre o chat
    openGeneralChat();

    const discreetTourBtn = screen.getByRole('button', {
      name: /fazer tour interativo pela loja/i,
    });
    expect(discreetTourBtn).toBeDefined();

    fireEvent.click(discreetTourBtn);
    expect(mockStartTour).toHaveBeenCalled();
  });
  it('exibe o badge da unidade no cabeçalho à esquerda da engrenagem e permite trocar de unidade pelo menu seletivo', () => {
    vi.useFakeTimers();
    render(<NortChatFloating whatsapp="5591983440880" />);

    // Abre o chat
    openGeneralChat();

    act(() => {
      vi.advanceTimersByTime(11000);
    });

    // Identificação
    fireEvent.change(screen.getByPlaceholderText('Como posso te chamar?'), {
      target: { value: 'Xilombo' },
    });
    fireEvent.change(screen.getByPlaceholderText('(91) 99999-9999'), {
      target: { value: '91988887777' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar no chat/i }));

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // Escolhe "Escolher uma unidade"
    fireEvent.click(screen.getByText(/🏬 escolher uma unidade/i));
    act(() => {
      vi.advanceTimersByTime(7000);
    });

    // Confirma unidade selecionada
    fireEvent.click(screen.getByRole('button', { name: /confirmar unidade selecionada/i }));
    act(() => {
      vi.advanceTimersByTime(10000);
    });

    // 1. Badge no topo à esquerda da engrenagem está presente
    const unitBadge = screen.getByRole('button', {
      name: /unidade de atendimento:.*clique para trocar/i,
    });
    expect(unitBadge).toBeDefined();

    // 2. Clica no badge para abrir o menu seletivo
    fireEvent.click(unitBadge);

    expect(screen.getByText(/seu atendimento atual é para a unidade:/i)).toBeDefined();

    // 3. Escolhe a filial Cidade Nova na lista
    const cidadeNovaBtn = screen.getByRole('button', {
      name: /unidade cidade nova \(ananindeua\)/i,
    });
    expect(cidadeNovaBtn).toBeDefined();
    fireEvent.click(cidadeNovaBtn);

    // 4. Modal fecha e badge atualiza para Cidade Nova
    expect(screen.queryByText(/escolha a unidade que prefere para continuar seu atendimento/i)).toBeNull();
    expect(
      screen.getByRole('button', {
        name: /unidade de atendimento: unidade cidade nova \(ananindeua\)\. clique para trocar/i,
      })
    ).toBeDefined();

    // 5. Chat exibe mensagens de troca de atendimento
    expect(screen.getByText(/trocar atendimento para unidade cidade nova/i)).toBeDefined();
    expect(
      screen.getByText(/perfeito! atualizei seu atendimento para a unidade cidade nova/i)
    ).toBeDefined();
  });

});
