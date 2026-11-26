import React, { useState, useEffect, useMemo } from 'react';
import {
  LayoutDashboard, Users, Calendar, CheckSquare, DollarSign, MessageCircle,
  BarChart3, Settings, Search, Plus, Edit3, Trash2, Eye, Check, X,
  AlertTriangle, Clock, Phone, MapPin, Award, Shield, FileText,
  Download, RefreshCw, Send, Filter, Menu, UserPlus, TrendingUp,
  Activity, Bell, CheckCircle2, XCircle, Sparkles, Trophy, Shirt,
  HeartPulse, LayoutGrid, List, Flame, Star, Zap, Server
} from 'lucide-react';

// ============================================================================
// UTILITÁRIOS DE DATA, MOEDA E CÁLCULOS
// ============================================================================
const TODAY_STR = new Date().toISOString().split('T')[0];

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function diffDays(date1Str, date2Str) {
  const d1 = new Date(date1Str + 'T12:00:00');
  const d2 = new Date(date2Str + 'T12:00:00');
  return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
}

function formatDateBR(dateStr) {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatCurrency(val) {
  return Number(val || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function calculateAge(birthDateStr) {
  if (!birthDateStr) return 0;
  const today = new Date();
  const birth = new Date(birthDateStr + 'T12:00:00');
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function suggestCategory(birthDateStr) {
  const age = calculateAge(birthDateStr);
  if (age <= 7) return 'Sub-07';
  if (age <= 9) return 'Sub-09';
  if (age <= 11) return 'Sub-11';
  if (age <= 13) return 'Sub-13';
  if (age <= 15) return 'Sub-15';
  return 'Sub-17';
}

function cleanPhone(phone) {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.startsWith('55') && digits.length >= 12) return digits;
  return '55' + digits;
}

function maskPhone(val) {
  const d = val.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

function maskCPF(val) {
  const d = val.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

const DAYS_OF_WEEK = [
  { id: 'Seg', label: 'Segunda' },
  { id: 'Ter', label: 'Terça' },
  { id: 'Qua', label: 'Quarta' },
  { id: 'Qui', label: 'Quinta' },
  { id: 'Sex', label: 'Sexta' },
  { id: 'Sab', label: 'Sábado' },
];

function getTodayDayCode() {
  const map = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'];
  return map[new Date().getDay()];
}

const POSICAO_SIGLA = {
  'Goleiro': 'GOL',
  'Zagueiro': 'ZAG',
  'Lateral': 'LAT',
  'Meio-campo': 'MEI',
  'Atacante': 'ATA',
  'Em avaliação': 'AVL',
};

// ============================================================================
// COMPONENTES VISUAIS: ESCUDO PERSONALIZÁVEL, CONTADOR ANIMADO E PLAYER CARD
// ============================================================================
function EscudoLogo({ config, size = 'md' }) {
  const escudo = config?.escudo || { corPrimaria: '#10B981', corSecundaria: '#0F172A', icone: 'trofeu', sigla: 'AFP' };
  const dims = size === 'lg' ? 'w-16 h-16' : size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const iconDims = size === 'lg' ? 'w-7 h-7' : size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <div className={`relative ${dims} flex items-center justify-center shrink-0 select-none transition-transform duration-300 hover:scale-105`}>
      <svg viewBox="0 0 100 115" className="w-full h-full drop-shadow-md">
        <defs>
          <linearGradient id={`grad_${size}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={escudo.corPrimaria} />
            <stop offset="100%" stopColor={escudo.corSecundaria} />
          </linearGradient>
        </defs>
        {/* Forma de Escudo Clássico */}
        <path
          d="M50 4 L92 18 V54 C92 84 50 110 50 110 C50 110 8 84 8 54 V18 L50 4 Z"
          fill={`url(#grad_${size})`}
          stroke="#FBBF24"
          strokeWidth="5"
        />
        {/* Faixa Diagonal Esportiva */}
        <path
          d="M16 32 L84 68 V50 L16 16 Z"
          fill="rgba(255,255,255,0.14)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white pb-1">
        {escudo.icone === 'estrela' ? (
          <Star className={`${iconDims} text-amber-300 fill-amber-300`} />
        ) : escudo.icone === 'raio' ? (
          <Zap className={`${iconDims} text-amber-300 fill-amber-300`} />
        ) : escudo.icone === 'escudo' ? (
          <Shield className={`${iconDims} text-white`} />
        ) : (
          <Trophy className={`${iconDims} text-amber-300`} />
        )}
        {size === 'lg' && (
          <span className="text-[9px] font-black tracking-widest uppercase mt-0.5 text-white drop-shadow">
            {escudo.sigla || 'PRO'}
          </span>
        )}
      </div>
    </div>
  );
}

function AnimatedNumber({ value, prefix = '', suffix = '', isCurrency = false }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = Number(value) || 0;
    if (end === 0) {
      setDisplay(0);
      return;
    }
    const duration = 550;
    const steps = 22;
    const stepVal = end / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      start += stepVal;
      if (currentStep >= steps) {
        setDisplay(end);
        clearInterval(timer);
      } else {
        setDisplay(start);
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  if (isCurrency) return <span>{formatCurrency(display)}</span>;
  return (
    <span>
      {prefix}
      {Math.round(display)}
      {suffix}
    </span>
  );
}

// ============================================================================
// GERADOR DE DADOS INICIAIS REALISTAS (SEED - 16 ALUNOS)
// ============================================================================
function createSeedData() {
  const currentMonth = TODAY_STR.slice(0, 7);
  const prevMonthDate = addDays(TODAY_STR, -30);
  const prevMonth = prevMonthDate.slice(0, 7);

  const config = {
    nomeEscolinha: 'ARENA FUTEBOL PRO',
    escudo: {
      corPrimaria: '#10B981',
      corSecundaria: '#0F172A',
      icone: 'trofeu',
      sigla: 'AFP',
    },
    cnpj: '42.891.504/0001-88',
    telefoneOficial: '(61) 99842-1100',
    endereco: 'Av. dos Esportes, Quadra 12 - Complexo Arena',
    chavePix: 'financeiro@arenafutebolpro.com.br',
    mensalidadePadrao: 160,
    taxaMatricula: 90,
    descontoIrmaosPercent: 15,
    multaAtrasoPercent: 2,
    jurosDiarioPercent: 0.33,
    diasAlertaVencimento: 3,
    campos: ['Campo 1 - Gramado Oficial', 'Quadra Society A', 'Quadra Society B'],
    treinadores: [
      'Prof. Ricardo Almeida (CREF 01422)',
      'Prof. Lucas Mendes (CREF 01988)',
      'Prof. Fernanda Costa (Goleiros)',
    ],
    apiConfig: {
      ativo: false,
      provedor: 'Evolution API',
      url: '',
      token: '',
      intervaloSegundos: 15,
    },
    templates: {
      atraso:
        'Olá, [RESPONSAVEL]! Tudo bem? ⚽ Aqui é da secretaria da *[NOME_ESCOLINHA]*. Passando para lembrar que a mensalidade do(a) atleta *[ALUNO]* ([CATEGORIA]), no valor atualizado de *[VALOR]* com vencimento em *[VENCIMENTO]*, encontra-se em aberto há *[DIAS_ATRASO] dias*. Para facilitar, segue nossa chave PIX: `[CHAVE_PIX]`. Caso já tenha efetuado o pagamento, por favor desconsidere e nos envie o comprovante! 🤝',
      lembrete:
        'Olá, [RESPONSAVEL]! ⚽ Lembrete amigo da *[NOME_ESCOLINHA]*: a mensalidade de *[ALUNO]* ([CATEGORIA]) no valor de *[VALOR]* vence em *[VENCIMENTO]*. Chave PIX para pagamento rápido: `[CHAVE_PIX]`. Qualquer dúvida estamos à disposição!',
      recibo:
        'Olá, [RESPONSAVEL]! ✅ Confirmamos o recebimento da mensalidade de *[ALUNO]* ([CATEGORIA]) no valor de *[VALOR]*. Muito obrigado pela parceria e confiança na *[NOME_ESCOLINHA]*! ⚽🏆',
      faltas:
        'Olá, [RESPONSAVEL]! Tudo bem? Sentimos a falta do(a) atleta *[ALUNO]* nos últimos treinos da turma *[CATEGORIA]*. Está tudo bem por aí? Qualquer necessidade de justificativa ou ajuste de horário, conte conosco! ⚽',
      chuva:
        '⚠️ *COMUNICADO IMPORTANTE - [NOME_ESCOLINHA]* ⚠️\nOlá, [RESPONSAVEL]! Devido às condições climáticas e para segurança dos nossos atletas, os treinos de hoje da categoria *[CATEGORIA]* estão suspensos. A reposição será informada em breve! 🌧️⚽',
      convocacao:
        '🏆 *CONVOCAÇÃO OFICIAL - [NOME_ESCOLINHA]* 🏆\nOlá, [RESPONSAVEL]! O atleta *[ALUNO]* foi convocado para o amistoso da categoria *[CATEGORIA]* neste sábado às 09:00 no Campo 1. Favor confirmar presença e levar uniforme completo! ⚽🔥',
    },
  };

  const turmas = [
    {
      id: 't1',
      nome: 'Sub-09 Iniciação',
      categoria: 'Sub-09',
      dias: ['Seg', 'Qua'],
      horarioInicio: '17:30',
      horarioFim: '18:30',
      campo: 'Quadra Society A',
      treinador: 'Prof. Ricardo Almeida (CREF 01422)',
      limiteVagas: 18,
    },
    {
      id: 't2',
      nome: 'Sub-11 Formação',
      categoria: 'Sub-11',
      dias: ['Seg', 'Qua', 'Sex'],
      horarioInicio: '18:30',
      horarioFim: '19:45',
      campo: 'Campo 1 - Gramado Oficial',
      treinador: 'Prof. Ricardo Almeida (CREF 01422)',
      limiteVagas: 22,
    },
    {
      id: 't3',
      nome: 'Sub-13 Competição',
      categoria: 'Sub-13',
      dias: ['Ter', 'Qui'],
      horarioInicio: '18:00',
      horarioFim: '19:30',
      campo: 'Campo 1 - Gramado Oficial',
      treinador: 'Prof. Lucas Mendes (CREF 01988)',
      limiteVagas: 22,
    },
    {
      id: 't4',
      nome: 'Sub-15 Performance',
      categoria: 'Sub-15',
      dias: ['Ter', 'Qui', 'Sab'],
      horarioInicio: '19:30',
      horarioFim: '21:00',
      campo: 'Campo 1 - Gramado Oficial',
      treinador: 'Prof. Lucas Mendes (CREF 01988)',
      limiteVagas: 24,
    },
  ];

  const responsaveis = [
    { id: 'r1', nome: 'Carlos Eduardo Silva', parentesco: 'Pai', cpf: '345.678.910-11', whatsapp: '(61) 99123-4501', whatsappEmergencia: '(61) 98811-2201', endereco: 'Rua das Palmeiras, 120 - Centro' },
    { id: 'r2', nome: 'Mariana Oliveira Santos', parentesco: 'Mãe', cpf: '412.890.123-44', whatsapp: '(61) 99234-5602', whatsappEmergencia: '(61) 98822-3302', endereco: 'Av. Brasil, 890 - Jardim América' },
    { id: 'r3', nome: 'Roberto Ferreira Costa', parentesco: 'Pai', cpf: '523.901.234-55', whatsapp: '(61) 99345-6703', whatsappEmergencia: '', endereco: 'Quadra 05, Conjunto B, Casa 14' },
    { id: 'r4', nome: 'Patrícia Lima Souza', parentesco: 'Mãe', cpf: '634.012.345-66', whatsapp: '(61) 99456-7804', whatsappEmergencia: '(61) 98111-9904', endereco: 'Rua Ipê Roxo, 45 - Vila Nova' },
    { id: 'r5', nome: 'Fernando Henrique Alves', parentesco: 'Pai', cpf: '745.123.456-77', whatsapp: '(61) 99567-8905', whatsappEmergencia: '', endereco: 'Alameda dos Jacarandás, 310' },
    { id: 'r6', nome: 'Juliana Pereira Rocha', parentesco: 'Mãe', cpf: '856.234.567-88', whatsapp: '(61) 99678-9006', whatsappEmergencia: '(61) 98765-4306', endereco: 'Rua 14, Lote 08 - Setor Sul' },
    { id: 'r7', nome: 'Marcos Vinícius Gomes', parentesco: 'Pai', cpf: '967.345.678-99', whatsapp: '(61) 99789-0107', whatsappEmergencia: '', endereco: 'Av. Independência, 1420' },
    { id: 'r8', nome: 'Fernanda Cristina Martins', parentesco: 'Mãe', cpf: '178.456.789-10', whatsapp: '(61) 99890-1208', whatsappEmergencia: '(61) 98444-5508', endereco: 'Quadra 18, Casa 03 - Residencial Park' },
    { id: 'r9', nome: 'André Luiz Carvalho', parentesco: 'Pai', cpf: '289.567.890-21', whatsapp: '(61) 99901-2309', whatsappEmergencia: '', endereco: 'Rua São Jorge, 77 - Bela Vista' },
    { id: 'r10', nome: 'Camila Rodrigues Dias', parentesco: 'Mãe', cpf: '390.678.901-32', whatsapp: '(61) 99012-3410', whatsappEmergencia: '(61) 98333-2210', endereco: 'Av. Contorno, 550' },
    { id: 'r11', nome: 'Ricardo Barbosa Nogueira', parentesco: 'Pai', cpf: '401.789.012-43', whatsapp: '(61) 98123-4511', whatsappEmergencia: '', endereco: 'Rua das Acácias, 202' },
    { id: 'r12', nome: 'Tatiane Moura Ribeiro', parentesco: 'Mãe', cpf: '512.890.123-54', whatsapp: '(61) 98234-5612', whatsappEmergencia: '(61) 99111-0012', endereco: 'Quadra 09, Bloco C, Ap 102' },
    { id: 'r13', nome: 'Sérgio Antônio Monteiro', parentesco: 'Avô', cpf: '623.901.234-65', whatsapp: '(61) 98345-6713', whatsappEmergencia: '', endereco: 'Rua Goiás, 910 - Centro' },
    { id: 'r14', nome: 'Vanessa Castro Freitas', parentesco: 'Mãe', cpf: '734.012.345-76', whatsapp: '(61) 98456-7814', whatsappEmergencia: '(61) 99222-3314', endereco: 'Av. das Nações, 300' },
    { id: 'r15', nome: 'Rodrigo Teixeira Pinto', parentesco: 'Pai', cpf: '845.123.456-87', whatsapp: '(61) 98567-8915', whatsappEmergencia: '', endereco: 'Rua Santa Luzia, 64' },
  ];

  const currentMonthNum = TODAY_STR.slice(5, 7);

  const alunos = [
    { id: 'a1', nome: 'Gabriel Silva', apelido: 'Gabi', dataNascimento: `2018-${currentMonthNum}-14`, posicao: 'Atacante', uniforme: '10 Infantil', turmaId: 't1', responsavelId: 'r1', diaVencimento: 10, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'O+', atestadoMedico: 'Ok', obsTecnicas: 'Ótima finalização com a perna esquerda, muito ágil.' },
    { id: 'a2', nome: 'Lucas Oliveira Santos', apelido: 'Luquinhas', dataNascimento: '2018-04-22', posicao: 'Meio-campo', uniforme: '10 Infantil', turmaId: 't1', responsavelId: 'r2', diaVencimento: 10, status: 'Ativo', alergias: 'Dipirona', tipoSanguineo: 'A+', atestadoMedico: 'Ok', obsTecnicas: 'Irmão do Pedro (Sub-13). Excelente visão de jogo.' },
    { id: 'a3', nome: 'Enzo Ferreira Costa', apelido: 'Enzo', dataNascimento: '2017-08-05', posicao: 'Goleiro', uniforme: '12 Infantil', turmaId: 't1', responsavelId: 'r3', diaVencimento: 15, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'B+', atestadoMedico: 'Pendente', obsTecnicas: 'Bons reflexos, precisa melhorar reposição com os pés.' },
    { id: 'a4', nome: 'Heitor Lima Souza', apelido: 'Heitor', dataNascimento: '2018-01-19', posicao: 'Zagueiro', uniforme: '10 Infantil', turmaId: 't1', responsavelId: 'r4', diaVencimento: 5, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'O-', atestadoMedico: 'Ok', obsTecnicas: 'Forte na marcação individual.' },
    { id: 'a5', nome: 'Davi Henrique Alves', apelido: 'Davizinho', dataNascimento: `2016-${currentMonthNum}-26`, posicao: 'Meio-campo', uniforme: '14 Infantil', turmaId: 't2', responsavelId: 'r5', diaVencimento: 10, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'A+', atestadoMedico: 'Ok', obsTecnicas: 'Capitão da turma, lidera bem os colegas.' },
    { id: 'a6', nome: 'Arthur Pereira Rocha', apelido: 'Tutu', dataNascimento: '2015-09-12', posicao: 'Lateral', uniforme: '14 Infantil', turmaId: 't2', responsavelId: 'r6', diaVencimento: 15, status: 'Ativo', alergias: 'Amendoim', tipoSanguineo: 'AB+', atestadoMedico: 'Ok', obsTecnicas: 'Muita resistência física e apoio ofensivo.' },
    { id: 'a7', nome: 'Bernardo Gomes', apelido: 'Bê', dataNascimento: '2016-03-30', posicao: 'Atacante', uniforme: '14 Infantil', turmaId: 't2', responsavelId: 'r7', diaVencimento: 5, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'O+', atestadoMedico: 'Pendente', obsTecnicas: 'Velocidade acima da média.' },
    { id: 'a8', nome: 'Samuel Martins', apelido: 'Samuca', dataNascimento: '2015-12-03', posicao: 'Zagueiro', uniforme: '16 Infantil', turmaId: 't2', responsavelId: 'r8', diaVencimento: 20, status: 'Bolsista', alergias: 'Nenhuma', tipoSanguineo: 'A-', atestadoMedico: 'Ok', obsTecnicas: 'Bolsa 50% por destaque técnico no campeonato regional.' },
    { id: 'a9', nome: 'Pedro Oliveira Santos', apelido: 'Pedrão', dataNascimento: '2014-05-18', posicao: 'Zagueiro', uniforme: 'P Adulto', turmaId: 't3', responsavelId: 'r2', diaVencimento: 10, status: 'Ativo', alergias: 'Dipirona', tipoSanguineo: 'A+', atestadoMedico: 'Ok', obsTecnicas: 'Irmão do Lucas (Sub-09). Excelente jogo aéreo.' },
    { id: 'a10', nome: 'Rafael Carvalho', apelido: 'Rafa', dataNascimento: '2013-07-21', posicao: 'Meio-campo', uniforme: 'P Adulto', turmaId: 't3', responsavelId: 'r9', diaVencimento: 10, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'O+', atestadoMedico: 'Ok', obsTecnicas: 'Cobrador oficial de faltas e escanteios.' },
    { id: 'a11', nome: 'Mateus Rodrigues Dias', apelido: 'Mat', dataNascimento: '2014-02-11', posicao: 'Goleiro', uniforme: 'M Adulto', turmaId: 't3', responsavelId: 'r10', diaVencimento: 15, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'B-', atestadoMedico: 'Ok', obsTecnicas: 'Envergadura excelente, treina também com goleiros.' },
    { id: 'a12', nome: 'Gustavo Nogueira', apelido: 'Guga', dataNascimento: '2013-10-09', posicao: 'Lateral', uniforme: 'P Adulto', turmaId: 't3', responsavelId: 'r11', diaVencimento: 5, status: 'Trancado', alergias: 'Nenhuma', tipoSanguineo: 'O+', atestadoMedico: 'Ok', obsTecnicas: 'Trancado temporariamente por viagem familiar.' },
    { id: 'a13', nome: 'João Pedro Ribeiro', apelido: 'JP', dataNascimento: '2012-06-15', posicao: 'Atacante', uniforme: 'M Adulto', turmaId: 't4', responsavelId: 'r12', diaVencimento: 10, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'A+', atestadoMedico: 'Ok', obsTecnicas: 'Artilheiro da categoria com 14 gols no semestre.' },
    { id: 'a14', nome: 'Cauã Monteiro', apelido: 'Cauã', dataNascimento: `2011-${currentMonthNum}-08`, posicao: 'Meio-campo', uniforme: 'G Adulto', turmaId: 't4', responsavelId: 'r13', diaVencimento: 10, status: 'Ativo', alergias: 'Lactose', tipoSanguineo: 'O+', atestadoMedico: 'Ok', obsTecnicas: 'Volante moderno com boa saída de bola.' },
    { id: 'a15', nome: 'Vinícius Castro Freitas', apelido: 'Vini', dataNascimento: '2012-09-27', posicao: 'Lateral', uniforme: 'M Adulto', turmaId: 't4', responsavelId: 'r14', diaVencimento: 20, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'AB-', atestadoMedico: 'Pendente', obsTecnicas: 'Precisa renovar atestado médico até fim do mês.' },
    { id: 'a16', nome: 'Thiago Teixeira Pinto', apelido: 'Thiaguinho', dataNascimento: '2011-11-29', posicao: 'Zagueiro', uniforme: 'G Adulto', turmaId: 't4', responsavelId: 'r15', diaVencimento: 5, status: 'Ativo', alergias: 'Nenhuma', tipoSanguineo: 'O+', atestadoMedico: 'Ok', obsTecnicas: 'Forte liderança defensiva.' },
  ];

  // 5 Inadimplentes com 3, 9, 15, 24 e 32 dias de atraso
  const mensalidades = [
    { id: 'm1', alunoId: 'a1', responsavelId: 'r1', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -10), dataPagamento: addDays(TODAY_STR, -11), formaPagamento: 'PIX', status: 'Pago' },
    { id: 'm2', alunoId: 'a2', responsavelId: 'r2', competencia: currentMonth, valorOriginal: 160, desconto: 24, dataVencimento: addDays(TODAY_STR, -5), dataPagamento: addDays(TODAY_STR, -5), formaPagamento: 'PIX', status: 'Pago' },
    { id: 'm3', alunoId: 'a9', responsavelId: 'r2', competencia: currentMonth, valorOriginal: 160, desconto: 24, dataVencimento: addDays(TODAY_STR, -5), dataPagamento: addDays(TODAY_STR, -5), formaPagamento: 'PIX', status: 'Pago' },
    { id: 'm4', alunoId: 'a5', responsavelId: 'r5', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -8), dataPagamento: addDays(TODAY_STR, -8), formaPagamento: 'Cartão de Crédito', status: 'Pago' },
    { id: 'm5', alunoId: 'a8', responsavelId: 'r8', competencia: currentMonth, valorOriginal: 160, desconto: 80, dataVencimento: addDays(TODAY_STR, -3), dataPagamento: addDays(TODAY_STR, -4), formaPagamento: 'Dinheiro', status: 'Pago' },
    { id: 'm6', alunoId: 'a11', responsavelId: 'r10', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -6), dataPagamento: addDays(TODAY_STR, -6), formaPagamento: 'PIX', status: 'Pago' },
    { id: 'm7', alunoId: 'a14', responsavelId: 'r13', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -2), dataPagamento: addDays(TODAY_STR, -2), formaPagamento: 'Cartão de Débito', status: 'Pago' },

    // Vencendo hoje ou nos próximos 3 dias
    { id: 'm8', alunoId: 'a6', responsavelId: 'r6', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: TODAY_STR, dataPagamento: null, formaPagamento: null, status: 'A Vencer' },
    { id: 'm9', alunoId: 'a15', responsavelId: 'r14', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, 2), dataPagamento: null, formaPagamento: null, status: 'A Vencer' },
    { id: 'm10', alunoId: 'a10', responsavelId: 'r9', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, 8), dataPagamento: null, formaPagamento: null, status: 'A Vencer' },

    // 5 Inadimplentes (3, 9, 15, 24, 32 dias de atraso)
    { id: 'm11', alunoId: 'a3', responsavelId: 'r3', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -3), dataPagamento: null, formaPagamento: null, status: 'Atrasado' },
    { id: 'm12', alunoId: 'a4', responsavelId: 'r4', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -9), dataPagamento: null, formaPagamento: null, status: 'Atrasado' },
    { id: 'm13', alunoId: 'a7', responsavelId: 'r7', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -15), dataPagamento: null, formaPagamento: null, status: 'Atrasado' },
    { id: 'm14', alunoId: 'a13', responsavelId: 'r12', competencia: currentMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -24), dataPagamento: null, formaPagamento: null, status: 'Atrasado' },
    { id: 'm15', alunoId: 'a16', responsavelId: 'r15', competencia: prevMonth, valorOriginal: 160, desconto: 0, dataVencimento: addDays(TODAY_STR, -32), dataPagamento: null, formaPagamento: null, status: 'Atrasado' },
  ];

  const lancamentosExtras = [
    { id: 'e1', alunoId: 'a1', descricao: 'Kit Uniforme Oficial (Camisa + Calção + Meião)', valor: 135, data: addDays(TODAY_STR, -12), status: 'Pago', formaPagamento: 'PIX' },
    { id: 'e2', alunoId: 'a13', descricao: 'Taxa Inscrição Copa Regional Sub-15', valor: 80, data: addDays(TODAY_STR, -4), status: 'Pendente', formaPagamento: null },
  ];

  const d1 = addDays(TODAY_STR, -14);
  const d2 = addDays(TODAY_STR, -10);
  const d3 = addDays(TODAY_STR, -7);
  const d4 = addDays(TODAY_STR, -3);

  const frequencias = [
    { id: 'f1', data: d1, turmaId: 't1', alunoId: 'a1', status: 'Presente' },
    { id: 'f2', data: d1, turmaId: 't1', alunoId: 'a2', status: 'Presente' },
    { id: 'f3', data: d1, turmaId: 't1', alunoId: 'a3', status: 'Presente' },
    { id: 'f4', data: d1, turmaId: 't1', alunoId: 'a4', status: 'Presente' },

    { id: 'f5', data: d2, turmaId: 't1', alunoId: 'a1', status: 'Presente' },
    { id: 'f6', data: d2, turmaId: 't1', alunoId: 'a2', status: 'Presente' },
    { id: 'f7', data: d2, turmaId: 't1', alunoId: 'a3', status: 'Falta' },
    { id: 'f8', data: d2, turmaId: 't1', alunoId: 'a4', status: 'Presente' },

    { id: 'f9', data: d3, turmaId: 't1', alunoId: 'a1', status: 'Presente' },
    { id: 'f10', data: d3, turmaId: 't1', alunoId: 'a2', status: 'Justificada' },
    { id: 'f11', data: d3, turmaId: 't1', alunoId: 'a3', status: 'Falta' },
    { id: 'f12', data: d3, turmaId: 't1', alunoId: 'a4', status: 'Presente' },

    { id: 'f13', data: d4, turmaId: 't1', alunoId: 'a1', status: 'Presente' },
    { id: 'f14', data: d4, turmaId: 't1', alunoId: 'a2', status: 'Presente' },
    { id: 'f15', data: d4, turmaId: 't1', alunoId: 'a3', status: 'Falta' }, // 3 faltas seguidas!
    { id: 'f16', data: d4, turmaId: 't1', alunoId: 'a4', status: 'Presente' },

    { id: 'f17', data: d2, turmaId: 't2', alunoId: 'a5', status: 'Presente' },
    { id: 'f18', data: d2, turmaId: 't2', alunoId: 'a6', status: 'Presente' },
    { id: 'f19', data: d2, turmaId: 't2', alunoId: 'a7', status: 'Falta' },
    { id: 'f20', data: d2, turmaId: 't2', alunoId: 'a8', status: 'Presente' },

    { id: 'f21', data: d3, turmaId: 't2', alunoId: 'a5', status: 'Presente' },
    { id: 'f22', data: d3, turmaId: 't2', alunoId: 'a6', status: 'Presente' },
    { id: 'f23', data: d3, turmaId: 't2', alunoId: 'a7', status: 'Falta' },
    { id: 'f24', data: d3, turmaId: 't2', alunoId: 'a8', status: 'Presente' },

    { id: 'f25', data: d4, turmaId: 't2', alunoId: 'a5', status: 'Presente' },
    { id: 'f26', data: d4, turmaId: 't2', alunoId: 'a6', status: 'Presente' },
    { id: 'f27', data: d4, turmaId: 't2', alunoId: 'a7', status: 'Falta' }, // 3 faltas seguidas!
    { id: 'f28', data: d4, turmaId: 't2', alunoId: 'a8', status: 'Presente' },

    { id: 'f29', data: d4, turmaId: 't3', alunoId: 'a9', status: 'Presente' },
    { id: 'f30', data: d4, turmaId: 't3', alunoId: 'a10', status: 'Presente' },
    { id: 'f31', data: d4, turmaId: 't3', alunoId: 'a11', status: 'Presente' },
    { id: 'f32', data: d4, turmaId: 't4', alunoId: 'a13', status: 'Presente' },
    { id: 'f33', data: d4, turmaId: 't4', alunoId: 'a14', status: 'Presente' },
    { id: 'f34', data: d4, turmaId: 't4', alunoId: 'a15', status: 'Justificada' },
    { id: 'f35', data: d4, turmaId: 't4', alunoId: 'a16', status: 'Presente' },
  ];

  const historicoMensagens = [
    {
      id: 'msg1',
      dataHora: `${addDays(TODAY_STR, -5)} 14:22`,
      responsavelId: 'r2',
      alunoId: 'a2',
      tipo: 'Recibo de Pagamento',
      mensagem: 'Olá, Mariana Oliveira Santos! ✅ Confirmamos o recebimento da mensalidade de Lucas Oliveira Santos...',
      status: 'Enviado',
    },
    {
      id: 'msg2',
      dataHora: `${addDays(TODAY_STR, -2)} 10:15`,
      responsavelId: 'r7',
      alunoId: 'a7',
      tipo: 'Cobrança de Atraso',
      mensagem: 'Olá, Marcos Vinícius Gomes! Passando para lembrar que a mensalidade do atleta Bernardo Gomes encontra-se em aberto...',
      status: 'Enviado',
    },
  ];

  return { config, turmas, responsaveis, alunos, mensalidades, lancamentosExtras, frequencias, historicoMensagens };
}

const STORAGE_KEY = 'ARENA_FUTEBOL_PRO_V2';

// ============================================================================
// COMPONENTE PRINCIPAL DA APLICAÇÃO
// ============================================================================
export default function App() {
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Erro ao ler localStorage:', e);
    }
    return createSeedData();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('Erro ao salvar no localStorage:', e);
    }
  }, [db]);

  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [celebrationBanner, setCelebrationBanner] = useState(null);

  const [selectedChamadaTurmaId, setSelectedChamadaTurmaId] = useState('');
  const [selectedChamadaDate, setSelectedChamadaDate] = useState(TODAY_STR);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const triggerGoalCelebration = (alunoNome, valor) => {
    setCelebrationBanner({ alunoNome, valor });
    setTimeout(() => setCelebrationBanner(null), 4000);
  };

  // Recálculo automático de status e atrasos
  const processedMensalidades = useMemo(() => {
    return db.mensalidades.map((m) => {
      const baseValue = Math.max(0, Number(m.valorOriginal) - Number(m.desconto || 0));
      if (m.status === 'Pago') {
        return {
          ...m,
          computedStatus: 'Pago',
          diasAtraso: 0,
          multaJuros: Number(m.multaJuros || 0),
          valorFinal: Number(m.valorPago || baseValue),
        };
      }
      const dias = diffDays(m.dataVencimento, TODAY_STR);
      if (dias > 0) {
        const multa = baseValue * (Number(db.config.multaAtrasoPercent || 0) / 100);
        const juros = baseValue * (Number(db.config.jurosDiarioPercent || 0) / 100) * dias;
        const acrescimo = Number((multa + juros).toFixed(2));
        return {
          ...m,
          computedStatus: 'Atrasado',
          diasAtraso: dias,
          multaJuros: acrescimo,
          valorFinal: Number((baseValue + acrescimo).toFixed(2)),
        };
      }
      const diasParaVencer = -dias;
      return {
        ...m,
        computedStatus: diasParaVencer <= Number(db.config.diasAlertaVencimento || 3) ? 'Vence em Breve' : 'A Vencer',
        diasAtraso: 0,
        diasParaVencer,
        multaJuros: 0,
        valorFinal: baseValue,
      };
    });
  }, [db.mensalidades, db.config]);

  const alunosFaltasConsecutivas = useMemo(() => {
    const alertas = [];
    db.alunos
      .filter((a) => a.status === 'Ativo' || a.status === 'Bolsista')
      .forEach((aluno) => {
        const freqAluno = db.frequencias
          .filter((f) => f.alunoId === aluno.id)
          .sort((a, b) => b.data.localeCompare(a.data));
        let streak = 0;
        for (const f of freqAluno) {
          if (f.status === 'Falta') streak++;
          else break;
        }
        if (streak >= 3) {
          alertas.push({ aluno, faltasSeguidas: streak });
        }
      });
    return alertas;
  }, [db.alunos, db.frequencias]);

  const buildWhatsappMessage = (template, { aluno, responsavel, mensalidade }) => {
    const turma = db.turmas.find((t) => t.id === aluno?.turmaId);
    let msg = template || '';
    msg = msg.replace(/\[RESPONSAVEL\]/g, responsavel?.nome || 'Responsável');
    msg = msg.replace(/\[ALUNO\]/g, aluno?.nome || 'Atleta');
    msg = msg.replace(/\[CATEGORIA\]/g, turma?.categoria || 'Geral');
    msg = msg.replace(/\[NOME_ESCOLINHA\]/g, db.config.nomeEscolinha || 'ARENA FUTEBOL PRO');
    msg = msg.replace(/\[CHAVE_PIX\]/g, db.config.chavePix || '');
    if (mensalidade) {
      msg = msg.replace(/\[VALOR\]/g, formatCurrency(mensalidade.valorFinal));
      msg = msg.replace(/\[VENCIMENTO\]/g, formatDateBR(mensalidade.dataVencimento));
      msg = msg.replace(/\[DIAS_ATRASO\]/g, String(mensalidade.diasAtraso || 0));
    }
    return msg;
  };

  const openWhatsAppAndLog = ({ responsavel, aluno, tipo, mensagem }) => {
    const phone = cleanPhone(responsavel?.whatsapp);
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(mensagem)}`;
    window.open(url, '_blank', 'noopener,noreferrer');

    const now = new Date();
    const stamp = `${now.toISOString().split('T')[0]} ${now.toTimeString().slice(0, 5)}`;
    const newLog = {
      id: 'msg_' + Date.now() + Math.random().toString(36).slice(2, 6),
      dataHora: stamp,
      responsavelId: responsavel?.id,
      alunoId: aluno?.id || null,
      tipo,
      mensagem,
      status: 'Enviado',
    };
    setDb((prev) => ({
      ...prev,
      historicoMensagens: [newLog, ...prev.historicoMensagens],
    }));
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'alunos', label: 'Alunos & Responsáveis', icon: Users },
    { id: 'turmas', label: 'Turmas & Treinos', icon: Calendar },
    { id: 'chamada', label: 'Chamada / Frequência', icon: CheckSquare },
    {
      id: 'financeiro',
      label: 'Mensalidades & Caixa',
      icon: DollarSign,
      badge: processedMensalidades.filter((m) => m.computedStatus === 'Atrasado').length,
    },
    { id: 'whatsapp', label: 'WhatsApp (Indiv. & Massa)', icon: MessageCircle },
    { id: 'relatorios', label: 'Relatórios', icon: BarChart3 },
    { id: 'configuracoes', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col lg:flex-row font-sans selection:bg-emerald-500 selection:text-white">
      {/* ESTILOS DE ANIMAÇÕES ESPORTIVAS CUSTOMIZADAS */}
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(14px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes floatBall {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-10px) rotate(18deg); }
        }
        @keyframes pitchShimmer {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes pulseGlowRed {
          0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.35); }
          50% { box-shadow: 0 0 0 8px rgba(239, 68, 68, 0); }
        }
        .animate-tab-enter {
          animation: fadeSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-ball-float {
          animation: floatBall 4s ease-in-out infinite;
        }
        .animate-alert-pulse {
          animation: pulseGlowRed 2.2s infinite;
        }
        .pitch-lines-bg {
          background-image:
            linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 36px 36px;
        }
      `}</style>

      {/* CELEBRAÇÃO DE GOL / PAGAMENTO CONFIRMADO */}
      {celebrationBanner && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border-2 border-amber-400 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 animate-tab-enter">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-amber-400 flex items-center justify-center text-2xl shadow-lg animate-bounce">
            ⚽
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">
              GOLAÇO NO CAIXA! PAGAMENTO CONFIRMADO
            </span>
            <p className="text-sm font-bold text-white">
              {celebrationBanner.alunoNome} — <span className="text-emerald-400">{formatCurrency(celebrationBanner.valor)}</span>
            </p>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-semibold animate-tab-enter ${
            toast.type === 'error'
              ? 'bg-red-600 text-white border-red-700'
              : toast.type === 'warning'
              ? 'bg-amber-500 text-slate-950 border-amber-600'
              : 'bg-emerald-600 text-white border-emerald-700'
          }`}
        >
          {toast.type === 'error' ? <AlertTriangle className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* MOBILE TOP BAR */}
      <header className="lg:hidden bg-slate-900 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <EscudoLogo config={db.config} size="sm" />
          <div>
            <h1 className="font-extrabold text-sm tracking-wide leading-tight">{db.config.nomeEscolinha}</h1>
            <p className="text-[11px] text-emerald-400 font-medium">Gestão Esportiva Pro</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
          aria-label="Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* OVERLAY MOBILE */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 z-30 lg:hidden backdrop-blur-xs"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR AZUL MARINHO PROFUNDO (#0F172A) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 bg-slate-900 text-slate-100 flex flex-col transition-transform duration-200 ease-in-out shrink-0 border-r border-slate-800 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-slate-800/90 flex items-center gap-3.5 bg-gradient-to-b from-slate-900 to-slate-950/60">
          <EscudoLogo config={db.config} size="md" />
          <div className="min-w-0">
            <h1 className="font-black text-base tracking-tight text-white truncate">{db.config.nomeEscolinha}</h1>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full mt-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              Temporada Ativa
            </span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-emerald-400 text-slate-950 font-extrabold shadow-lg shadow-emerald-500/25 translate-x-0.5'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white hover:translate-x-0.5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-slate-950 stroke-[2.5]' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge > 0 && (
                  <span
                    className={`text-xs font-black px-2 py-0.5 rounded-full ${
                      isActive ? 'bg-slate-950 text-emerald-400' : 'bg-red-500 text-white animate-pulse'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-950/60 text-xs text-slate-400 space-y-1.5">
          <div className="flex items-center justify-between">
            <span>Data Operacional:</span>
            <span className="text-slate-200 font-bold">{formatDateBR(TODAY_STR)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Elenco Ativo:</span>
            <span className="text-emerald-400 font-black">
              {db.alunos.filter((a) => a.status === 'Ativo' || a.status === 'Bolsista').length} atletas
            </span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main key={activeTab} className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto w-full animate-tab-enter">
        {activeTab === 'dashboard' && (
          <DashboardView
            db={db}
            processedMensalidades={processedMensalidades}
            alunosFaltasConsecutivas={alunosFaltasConsecutivas}
            onNavigate={setActiveTab}
            onOpenChamada={(turmaId) => {
              setSelectedChamadaTurmaId(turmaId);
              setSelectedChamadaDate(TODAY_STR);
              setActiveTab('chamada');
            }}
            buildWhatsappMessage={buildWhatsappMessage}
            openWhatsAppAndLog={openWhatsAppAndLog}
          />
        )}

        {activeTab === 'alunos' && (
          <AlunosView
            db={db}
            setDb={setDb}
            processedMensalidades={processedMensalidades}
            showToast={showToast}
            buildWhatsappMessage={buildWhatsappMessage}
            openWhatsAppAndLog={openWhatsAppAndLog}
          />
        )}

        {activeTab === 'turmas' && (
          <TurmasView
            db={db}
            setDb={setDb}
            showToast={showToast}
            onOpenChamada={(turmaId) => {
              setSelectedChamadaTurmaId(turmaId);
              setSelectedChamadaDate(TODAY_STR);
              setActiveTab('chamada');
            }}
          />
        )}

        {activeTab === 'chamada' && (
          <ChamadaView
            db={db}
            setDb={setDb}
            selectedTurmaId={selectedChamadaTurmaId}
            setSelectedTurmaId={setSelectedChamadaTurmaId}
            selectedDate={selectedChamadaDate}
            setSelectedDate={setSelectedChamadaDate}
            showToast={showToast}
          />
        )}

        {activeTab === 'financeiro' && (
          <FinanceiroView
            db={db}
            setDb={setDb}
            processedMensalidades={processedMensalidades}
            showToast={showToast}
            triggerGoalCelebration={triggerGoalCelebration}
            buildWhatsappMessage={buildWhatsappMessage}
            openWhatsAppAndLog={openWhatsAppAndLog}
          />
        )}

        {activeTab === 'whatsapp' && (
          <WhatsAppCenterView
            db={db}
            processedMensalidades={processedMensalidades}
            alunosFaltasConsecutivas={alunosFaltasConsecutivas}
            buildWhatsappMessage={buildWhatsappMessage}
            openWhatsAppAndLog={openWhatsAppAndLog}
            showToast={showToast}
          />
        )}

        {activeTab === 'relatorios' && (
          <RelatoriosView db={db} processedMensalidades={processedMensalidades} showToast={showToast} />
        )}

        {activeTab === 'configuracoes' && (
          <ConfiguracoesView db={db} setDb={setDb} showToast={showToast} createSeedData={createSeedData} />
        )}
      </main>
    </div>
  );
}

// ============================================================================
// 1. DASHBOARD PRINCIPAL COM HERO BANNER ESPORTIVO ANIMADO
// ============================================================================
function DashboardView({
  db,
  processedMensalidades,
  alunosFaltasConsecutivas,
  onNavigate,
  onOpenChamada,
  buildWhatsappMessage,
  openWhatsAppAndLog,
}) {
  const currentMonth = TODAY_STR.slice(0, 7);
  const currentMonthNum = TODAY_STR.slice(5, 7);

  const ativos = db.alunos.filter((a) => a.status === 'Ativo' || a.status === 'Bolsista');
  const inativos = db.alunos.filter((a) => a.status === 'Trancado' || a.status === 'Inativo');

  const todayCode = getTodayDayCode();
  const treinosHoje = db.turmas.filter((t) => t.dias.includes(todayCode));

  const totalFreq = db.frequencias.length;
  const presentes = db.frequencias.filter((f) => f.status === 'Presente' || f.status === 'Justificada').length;
  const taxaFrequencia = totalFreq > 0 ? Math.round((presentes / totalFreq) * 100) : 100;

  const aniversariantes = ativos.filter((a) => a.dataNascimento?.slice(5, 7) === currentMonthNum);

  const mensalidadesMes = processedMensalidades.filter((m) => m.competencia === currentMonth);
  const receitaPrevista = mensalidadesMes.reduce((acc, m) => acc + m.valorFinal, 0);
  const totalRecebido = mensalidadesMes.filter((m) => m.computedStatus === 'Pago').reduce((acc, m) => acc + m.valorFinal, 0);
  const totalAVencer = mensalidadesMes
    .filter((m) => m.computedStatus === 'A Vencer' || m.computedStatus === 'Vence em Breve')
    .reduce((acc, m) => acc + m.valorFinal, 0);

  const atrasadasAll = processedMensalidades.filter((m) => m.computedStatus === 'Atrasado');
  const totalEmAtraso = atrasadasAll.reduce((acc, m) => acc + m.valorFinal, 0);
  const alunosInadimplentesCount = new Set(atrasadasAll.map((m) => m.alunoId)).size;
  const taxaInadimplencia = ativos.length > 0 ? Math.round((alunosInadimplentesCount / ativos.length) * 100) : 0;

  const vencendoBreve = processedMensalidades.filter((m) => m.computedStatus === 'Vence em Breve');
  const atestadosPendentes = ativos.filter((a) => a.atestadoMedico === 'Pendente');

  return (
    <div className="space-y-6">
      {/* HERO BANNER ESPORTIVO ANIMADO COM LINHAS DE CAMPO E ESCUDO */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950 text-white p-6 sm:p-8 shadow-xl border border-slate-800">
        {/* Textura de Linhas de Gramado */}
        <div className="absolute inset-0 pitch-lines-bg opacity-60 pointer-events-none" />
        {/* Círculo Central Decorativo de Campo */}
        <div className="hidden md:block absolute -right-16 -top-16 w-72 h-72 rounded-full border-2 border-emerald-500/20 pointer-events-none" />
        <div className="hidden md:block absolute right-14 top-14 w-12 h-12 rounded-full bg-emerald-500/10 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4 sm:gap-5">
            <EscudoLogo config={db.config} size="lg" />
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Centro de Comando Esportivo & Financeiro
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
                {db.config.nomeEscolinha}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
                Hoje ({todayCode}, {formatDateBR(TODAY_STR)}) temos{' '}
                <strong className="text-emerald-400">{treinosHoje.length} treino(s)</strong> programado(s) e{' '}
                <strong className="text-amber-400">{ativos.length} atletas ativos</strong> em formação.
              </p>
            </div>
          </div>

          {/* Atalhos Rápidos + Bola Flutuante */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onNavigate('alunos')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-xs border border-white/15 text-white text-xs sm:text-sm font-bold transition hover:-translate-y-0.5"
            >
              <UserPlus className="w-4 h-4 text-emerald-400" />
              Nova Matrícula
            </button>
            <button
              onClick={() => onNavigate('chamada')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black shadow-lg shadow-amber-400/20 transition hover:-translate-y-0.5"
            >
              <CheckSquare className="w-4 h-4" />
              Fazer Chamada
            </button>
            <button
              onClick={() => onNavigate('whatsapp')}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs sm:text-sm font-black shadow-lg shadow-emerald-500/25 transition hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" />
              Cobrar Atrasados ({alunosInadimplentesCount})
            </button>

            {/* Ilustração Bola Animada */}
            <div className="hidden xl:flex ml-2 w-12 h-12 rounded-2xl bg-white/5 border border-white/10 items-center justify-center text-2xl animate-ball-float select-none">
              ⚽
            </div>
          </div>
        </div>
      </div>

      {/* BLOCO 1: INDICADORES ESPORTIVOS E OPERACIONAIS */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-emerald-600" />
          Indicadores Esportivos & Elenco
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Alunos Ativos</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">
              <AnimatedNumber value={ativos.length} />
            </p>
            <p className="text-xs text-emerald-600 font-semibold mt-1">Matriculados em campo</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Trancados / Inativos</span>
              <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                <XCircle className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">
              <AnimatedNumber value={inativos.length} />
            </p>
            <p className="text-xs text-slate-500 mt-1">Matrículas pausadas</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Treinos Hoje ({todayCode})</span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">
              <AnimatedNumber value={treinosHoje.length} />
            </p>
            <p className="text-xs text-blue-600 font-semibold mt-1">Turmas programadas</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Frequência Média</span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">
              <AnimatedNumber value={taxaFrequencia} suffix="%" />
            </p>
            <p className="text-xs text-slate-500 mt-1">Assiduidade nos treinos</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Aniversariantes Mês</span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">
              <AnimatedNumber value={aniversariantes.length} />
            </p>
            <p className="text-xs text-amber-600 font-semibold mt-1 truncate">
              {aniversariantes.map((a) => a.apelido || a.nome.split(' ')[0]).join(', ') || 'Nenhum este mês'}
            </p>
          </div>
        </div>
      </div>

      {/* BLOCO 2: INDICADORES FINANCEIROS */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
          <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
          Saúde Financeira ({currentMonth})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
            <span className="text-xs font-bold text-slate-500">Receita Prevista (Mês)</span>
            <p className="text-2xl font-black text-slate-900 mt-2">
              <AnimatedNumber value={receitaPrevista} isCurrency />
            </p>
            <span className="inline-block text-xs text-slate-500 mt-1">{mensalidadesMes.length} mensalidades geradas</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border-l-4 border-l-emerald-500 border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
            <span className="text-xs font-bold text-emerald-700">Total Recebido (Pagos)</span>
            <p className="text-2xl font-black text-emerald-600 mt-2">
              <AnimatedNumber value={totalRecebido} isCurrency />
            </p>
            <span className="inline-block text-xs text-emerald-600 font-semibold mt-1">
              {mensalidadesMes.filter((m) => m.computedStatus === 'Pago').length} baixas confirmadas
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border-l-4 border-l-blue-500 border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
            <span className="text-xs font-bold text-blue-700">Total a Vencer</span>
            <p className="text-2xl font-black text-blue-600 mt-2">
              <AnimatedNumber value={totalAVencer} isCurrency />
            </p>
            <span className="inline-block text-xs text-slate-500 mt-1">Dentro do prazo</span>
          </div>

          <div
            className={`bg-white p-5 rounded-2xl border-l-4 border-l-red-500 border border-slate-200/80 shadow-xs hover:shadow-md transition-all ${
              alunosInadimplentesCount > 0 ? 'animate-alert-pulse' : ''
            }`}
          >
            <span className="text-xs font-bold text-red-700">Em Atraso / Inadimplência</span>
            <p className="text-2xl font-black text-red-600 mt-2">
              <AnimatedNumber value={totalEmAtraso} isCurrency />
            </p>
            <span className="inline-block text-xs text-red-600 font-extrabold mt-1">
              {alunosInadimplentesCount} aluno(s) em atraso
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all">
            <span className="text-xs font-bold text-slate-500">Taxa de Inadimplência</span>
            <p className={`text-2xl font-black mt-2 ${taxaInadimplencia > 20 ? 'text-red-600' : 'text-amber-600'}`}>
              <AnimatedNumber value={taxaInadimplencia} suffix="%" />
            </p>
            <div className="w-full bg-slate-100 h-2.5 rounded-full mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${taxaInadimplencia > 20 ? 'bg-red-500' : 'bg-amber-500'}`}
                style={{ width: `${Math.min(100, taxaInadimplencia)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* BLOCO 3: TREINOS DE HOJE & ALERTAS INTELIGENTES */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-slate-900">Treinos de Hoje ({todayCode})</h3>
                <p className="text-xs text-slate-500">Acesso rápido à lista de chamada em campo</p>
              </div>
            </div>
            <button onClick={() => onNavigate('turmas')} className="text-xs font-bold text-emerald-600 hover:underline">
              Grade completa →
            </button>
          </div>

          <div className="p-5 flex-1 space-y-3">
            {treinosHoje.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                <span className="text-3xl block mb-2">🏟️</span>
                <p className="text-sm font-bold text-slate-700">Nenhum treino agendado para hoje ({todayCode}).</p>
                <p className="text-xs text-slate-400 mt-1">Consulte toda a programação semanal na aba Turmas & Treinos.</p>
              </div>
            ) : (
              treinosHoje.map((t) => {
                const countAlunos = ativos.filter((a) => a.turmaId === t.id).length;
                return (
                  <div
                    key={t.id}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-emerald-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-slate-900 text-white text-xs font-bold">
                          {t.horarioInicio} - {t.horarioFim}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-xs font-black">
                          {t.categoria}
                        </span>
                        <span className="text-xs text-slate-500 font-semibold">
                          {countAlunos}/{t.limiteVagas} atletas
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 mt-1.5">{t.nome}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-3 mt-1">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {t.campo}
                        </span>
                        <span>• {t.treinador.split('(')[0]}</span>
                      </p>
                    </div>
                    <button
                      onClick={() => onOpenChamada(t.id)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs transition shrink-0"
                    >
                      <CheckSquare className="w-4 h-4" />
                      Fazer Chamada
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ALERTAS INTELIGENTES */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-slate-900">Alertas Inteligentes</h3>
                <p className="text-xs text-slate-500">Ações prioritárias para secretaria e comissão</p>
              </div>
            </div>
          </div>

          <div className="p-5 flex-1 space-y-3 max-h-[430px] overflow-y-auto">
            {atrasadasAll.slice(0, 3).map((m) => {
              const aluno = db.alunos.find((a) => a.id === m.alunoId);
              const resp = db.responsaveis.find((r) => r.id === m.responsavelId);
              return (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-red-50/80 border border-red-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-black uppercase">
                        Atraso {m.diasAtraso}d
                      </span>
                      <span className="font-bold text-sm text-slate-900 truncate">{aluno?.nome}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      Resp: {resp?.nome} • Valor: <strong className="text-red-700">{formatCurrency(m.valorFinal)}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const msg = buildWhatsappMessage(db.config.templates.atraso, { aluno, responsavel: resp, mensalidade: m });
                      openWhatsAppAndLog({ responsavel: resp, aluno, tipo: 'Cobrança de Atraso', mensagem: msg });
                    }}
                    className="px-3 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Cobrar
                  </button>
                </div>
              );
            })}

            {vencendoBreve.map((m) => {
              const aluno = db.alunos.find((a) => a.id === m.alunoId);
              const resp = db.responsaveis.find((r) => r.id === m.responsavelId);
              return (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 text-[10px] font-black uppercase">
                        {m.diasParaVencer === 0 ? 'Vence Hoje' : `Vence em ${m.diasParaVencer}d`}
                      </span>
                      <span className="font-bold text-sm text-slate-900 truncate">{aluno?.nome}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      Venc: {formatDateBR(m.dataVencimento)} • {formatCurrency(m.valorFinal)}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const msg = buildWhatsappMessage(db.config.templates.lembrete, { aluno, responsavel: resp, mensalidade: m });
                      openWhatsAppAndLog({ responsavel: resp, aluno, tipo: 'Lembrete Preventivo', mensagem: msg });
                    }}
                    className="px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Lembrar
                  </button>
                </div>
              );
            })}

            {alunosFaltasConsecutivas.map(({ aluno, faltasSeguidas }) => {
              const resp = db.responsaveis.find((r) => r.id === aluno.responsavelId);
              return (
                <div
                  key={aluno.id}
                  className="p-3.5 rounded-xl bg-orange-50/80 border border-orange-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-orange-600 text-white text-[10px] font-black uppercase">
                        {faltasSeguidas} Faltas Seguidas
                      </span>
                      <span className="font-bold text-sm text-slate-900 truncate">{aluno.nome}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">Risco de evasão • Resp: {resp?.nome}</p>
                  </div>
                  <button
                    onClick={() => {
                      const msg = buildWhatsappMessage(db.config.templates.faltas, { aluno, responsavel: resp });
                      openWhatsAppAndLog({ responsavel: resp, aluno, tipo: 'Aviso de Faltas', mensagem: msg });
                    }}
                    className="px-3 py-2 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Contatar
                  </button>
                </div>
              );
            })}

            {atestadosPendentes.map((aluno) => (
              <div
                key={aluno.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-700 text-white text-[10px] font-black uppercase">
                      Atestado Pendente
                    </span>
                    <span className="font-bold text-sm text-slate-900 truncate">{aluno.nome}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Documentação médica obrigatória pendente</p>
                </div>
                <button
                  onClick={() => onNavigate('alunos')}
                  className="px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold shrink-0"
                >
                  Ver Ficha
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. ALUNOS & RESPONSÁVEIS (PLAYER CARDS ESTILO FIFA + TABELA + PRONTUÁRIO)
// ============================================================================
function AlunosView({ db, setDb, processedMensalidades, showToast, buildWhatsappMessage, openWhatsAppAndLog }) {
  const [displayMode, setDisplayMode] = useState('cards'); // 'cards' | 'tabela'
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoria, setFilterCategoria] = useState('Todas');
  const [filterFinanceiro, setFilterFinanceiro] = useState('Todos');
  const [filterStatus, setFilterStatus] = useState('Todos');

  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingAluno, setEditingAluno] = useState(null);
  const [prontuarioAlunoId, setProntuarioAlunoId] = useState(null);
  const [prontuarioTab, setProntuarioTab] = useState('dados');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [respMode, setRespMode] = useState('novo');
  const [selectedRespId, setSelectedRespId] = useState('');
  const [formData, setFormData] = useState({
    nome: '',
    apelido: '',
    dataNascimento: '2016-05-10',
    posicao: 'Meio-campo',
    uniforme: '14 Infantil',
    turmaId: db.turmas[0]?.id || '',
    diaVencimento: 10,
    status: 'Ativo',
    alergias: 'Nenhuma',
    tipoSanguineo: 'O+',
    atestadoMedico: 'Ok',
    obsTecnicas: '',
    respNome: '',
    respParentesco: 'Pai',
    respCpf: '',
    respWhatsapp: '',
    respEmergencia: '',
    respEndereco: '',
    gerarMensalidadeInicial: true,
  });

  const openNewAlunoModal = () => {
    setEditingAluno(null);
    setRespMode('novo');
    setSelectedRespId(db.responsaveis[0]?.id || '');
    setFormData({
      nome: '',
      apelido: '',
      dataNascimento: '2016-05-10',
      posicao: 'Meio-campo',
      uniforme: '14 Infantil',
      turmaId: db.turmas[0]?.id || '',
      diaVencimento: 10,
      status: 'Ativo',
      alergias: 'Nenhuma',
      tipoSanguineo: 'O+',
      atestadoMedico: 'Ok',
      obsTecnicas: '',
      respNome: '',
      respParentesco: 'Pai',
      respCpf: '',
      respWhatsapp: '',
      respEmergencia: '',
      respEndereco: '',
      gerarMensalidadeInicial: true,
    });
    setFormModalOpen(true);
  };

  const openEditAlunoModal = (aluno) => {
    const resp = db.responsaveis.find((r) => r.id === aluno.responsavelId);
    setEditingAluno(aluno);
    setRespMode('existente');
    setSelectedRespId(aluno.responsavelId);
    setFormData({
      nome: aluno.nome,
      apelido: aluno.apelido || '',
      dataNascimento: aluno.dataNascimento,
      posicao: aluno.posicao,
      uniforme: aluno.uniforme,
      turmaId: aluno.turmaId,
      diaVencimento: aluno.diaVencimento || 10,
      status: aluno.status,
      alergias: aluno.alergias || 'Nenhuma',
      tipoSanguineo: aluno.tipoSanguineo || 'O+',
      atestadoMedico: aluno.atestadoMedico || 'Ok',
      obsTecnicas: aluno.obsTecnicas || '',
      respNome: resp?.nome || '',
      respParentesco: resp?.parentesco || 'Pai',
      respCpf: resp?.cpf || '',
      respWhatsapp: resp?.whatsapp || '',
      respEmergencia: resp?.whatsappEmergencia || '',
      respEndereco: resp?.endereco || '',
      gerarMensalidadeInicial: false,
    });
    setFormModalOpen(true);
  };

  const handleSaveAluno = (e) => {
    e.preventDefault();
    if (!formData.nome.trim()) {
      showToast('Informe o nome completo do atleta.', 'error');
      return;
    }

    let finalRespId = selectedRespId;
    let updatedResponsaveis = [...db.responsaveis];

    if (respMode === 'novo') {
      if (!formData.respNome.trim() || formData.respWhatsapp.replace(/\D/g, '').length < 10) {
        showToast('Preencha o nome e WhatsApp válido (com DDD) do responsável.', 'error');
        return;
      }
      finalRespId = 'r_' + Date.now();
      updatedResponsaveis.push({
        id: finalRespId,
        nome: formData.respNome.trim(),
        parentesco: formData.respParentesco,
        cpf: formData.respCpf,
        whatsapp: formData.respWhatsapp,
        whatsappEmergencia: formData.respEmergencia,
        endereco: formData.respEndereco,
      });
    } else if (editingAluno && respMode === 'existente') {
      updatedResponsaveis = updatedResponsaveis.map((r) =>
        r.id === finalRespId
          ? {
              ...r,
              nome: formData.respNome || r.nome,
              parentesco: formData.respParentesco || r.parentesco,
              cpf: formData.respCpf || r.cpf,
              whatsapp: formData.respWhatsapp || r.whatsapp,
              whatsappEmergencia: formData.respEmergencia,
              endereco: formData.respEndereco,
            }
          : r
      );
    }

    if (editingAluno) {
      const updatedAlunos = db.alunos.map((a) =>
        a.id === editingAluno.id
          ? {
              ...a,
              nome: formData.nome.trim(),
              apelido: formData.apelido.trim(),
              dataNascimento: formData.dataNascimento,
              posicao: formData.posicao,
              uniforme: formData.uniforme,
              turmaId: formData.turmaId,
              responsavelId: finalRespId,
              diaVencimento: Number(formData.diaVencimento),
              status: formData.status,
              alergias: formData.alergias,
              tipoSanguineo: formData.tipoSanguineo,
              atestadoMedico: formData.atestadoMedico,
              obsTecnicas: formData.obsTecnicas,
            }
          : a
      );
      setDb((prev) => ({ ...prev, responsaveis: updatedResponsaveis, alunos: updatedAlunos }));
      showToast('Cadastro do atleta atualizado com sucesso!');
    } else {
      const newAlunoId = 'a_' + Date.now();
      const newAluno = {
        id: newAlunoId,
        nome: formData.nome.trim(),
        apelido: formData.apelido.trim(),
        dataNascimento: formData.dataNascimento,
        posicao: formData.posicao,
        uniforme: formData.uniforme,
        turmaId: formData.turmaId,
        responsavelId: finalRespId,
        diaVencimento: Number(formData.diaVencimento),
        status: formData.status,
        alergias: formData.alergias,
        tipoSanguineo: formData.tipoSanguineo,
        atestadoMedico: formData.atestadoMedico,
        obsTecnicas: formData.obsTecnicas,
      };

      const irmaosCount = db.alunos.filter(
        (a) => a.responsavelId === finalRespId && (a.status === 'Ativo' || a.status === 'Bolsista')
      ).length;
      const temIrmao = irmaosCount > 0;
      const valorBase = Number(db.config.mensalidadePadrao || 160);
      const desconto = temIrmao ? Number(((valorBase * Number(db.config.descontoIrmaosPercent || 0)) / 100).toFixed(2)) : 0;

      const updatedMensalidades = [...db.mensalidades];
      if (formData.gerarMensalidadeInicial && (formData.status === 'Ativo' || formData.status === 'Bolsista')) {
        const comp = TODAY_STR.slice(0, 7);
        const dayStr = String(formData.diaVencimento).padStart(2, '0');
        updatedMensalidades.push({
          id: 'm_' + Date.now(),
          alunoId: newAlunoId,
          responsavelId: finalRespId,
          competencia: comp,
          valorOriginal: valorBase,
          desconto,
          dataVencimento: `${comp}-${dayStr}`,
          dataPagamento: null,
          formaPagamento: null,
          status: 'A Vencer',
        });
      }

      setDb((prev) => ({
        ...prev,
        responsaveis: updatedResponsaveis,
        alunos: [newAluno, ...prev.alunos],
        mensalidades: updatedMensalidades,
      }));
      showToast(
        temIrmao
          ? `Atleta matriculado com desconto de irmão (${db.config.descontoIrmaosPercent}%) aplicado!`
          : 'Atleta e responsável cadastrados com sucesso!'
      );
    }
    setFormModalOpen(false);
  };

  const handleDeleteAluno = (id) => {
    setDb((prev) => ({
      ...prev,
      alunos: prev.alunos.filter((a) => a.id !== id),
      mensalidades: prev.mensalidades.filter((m) => m.alunoId !== id),
      frequencias: prev.frequencias.filter((f) => f.alunoId !== id),
    }));
    setConfirmDeleteId(null);
    showToast('Registro do atleta removido.', 'warning');
  };

  const filteredAlunos = useMemo(() => {
    return db.alunos.filter((aluno) => {
      const resp = db.responsaveis.find((r) => r.id === aluno.responsavelId);
      const turma = db.turmas.find((t) => t.id === aluno.turmaId);
      const hasAtraso = processedMensalidades.some((m) => m.alunoId === aluno.id && m.computedStatus === 'Atrasado');

      const q = searchTerm.toLowerCase();
      const matchSearch =
        !q ||
        aluno.nome.toLowerCase().includes(q) ||
        (aluno.apelido || '').toLowerCase().includes(q) ||
        (resp?.nome || '').toLowerCase().includes(q) ||
        (resp?.whatsapp || '').includes(q);

      const matchCat = filterCategoria === 'Todas' || turma?.categoria === filterCategoria;
      const matchStatus = filterStatus === 'Todos' || aluno.status === filterStatus;
      const matchFin =
        filterFinanceiro === 'Todos' ||
        (filterFinanceiro === 'Inadimplente' && hasAtraso) ||
        (filterFinanceiro === 'Em Dia' && !hasAtraso);

      return matchSearch && matchCat && matchStatus && matchFin;
    });
  }, [db.alunos, db.responsaveis, db.turmas, processedMensalidades, searchTerm, filterCategoria, filterStatus, filterFinanceiro]);

  const prontuarioAluno = db.alunos.find((a) => a.id === prontuarioAlunoId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Elenco & Responsáveis</h2>
          <p className="text-sm text-slate-500 mt-0.5">Player Cards dos atletas, vínculo de irmãos e prontuário técnico</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-white p-1 rounded-xl border border-slate-200 flex shadow-xs">
            <button
              onClick={() => setDisplayMode('cards')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                displayMode === 'cards' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Player Cards
            </button>
            <button
              onClick={() => setDisplayMode('tabela')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                displayMode === 'tabela' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Tabela
            </button>
          </div>
          <button
            onClick={openNewAlunoModal}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/20 transition"
          >
            <Plus className="w-5 h-5" />
            Matricular Atleta
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar atleta, apelido, responsável..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <select
          value={filterCategoria}
          onChange={(e) => setFilterCategoria(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="Todas">Todas as Categorias</option>
          <option value="Sub-07">Sub-07</option>
          <option value="Sub-09">Sub-09</option>
          <option value="Sub-11">Sub-11</option>
          <option value="Sub-13">Sub-13</option>
          <option value="Sub-15">Sub-15</option>
          <option value="Sub-17">Sub-17</option>
        </select>

        <select
          value={filterFinanceiro}
          onChange={(e) => setFilterFinanceiro(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="Todos">Financeiro: Todos</option>
          <option value="Em Dia">Em Dia (Verde)</option>
          <option value="Inadimplente">Inadimplente (Vermelho)</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="Todos">Matrícula: Todas</option>
          <option value="Ativo">Ativo</option>
          <option value="Bolsista">Bolsista</option>
          <option value="Trancado">Trancado</option>
          <option value="Inativo">Inativo</option>
        </select>
      </div>

      {/* VISUALIZAÇÃO PLAYER CARDS ESTILO FIFA */}
      {displayMode === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredAlunos.map((aluno) => {
            const resp = db.responsaveis.find((r) => r.id === aluno.responsavelId);
            const turma = db.turmas.find((t) => t.id === aluno.turmaId);
            const irmaos = db.alunos.filter((a) => a.responsavelId === aluno.responsavelId && a.id !== aluno.id);
            const atrasadas = processedMensalidades.filter((m) => m.alunoId === aluno.id && m.computedStatus === 'Atrasado');
            const freqAluno = db.frequencias.filter((f) => f.alunoId === aluno.id);
            const pres = freqAluno.filter((f) => f.status === 'Presente' || f.status === 'Justificada').length;
            const pctFreq = freqAluno.length > 0 ? Math.round((pres / freqAluno.length) * 100) : 100;
            const age = calculateAge(aluno.dataNascimento);

            return (
              <div
                key={aluno.id}
                className="group relative bg-white rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 overflow-hidden flex flex-col justify-between"
              >
                {/* Header Estilo Card de Atleta */}
                <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-4 text-white pitch-lines-bg">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="block text-xl font-black text-amber-400 leading-none">
                        {POSICAO_SIGLA[aluno.posicao] || 'ATL'}
                      </span>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-black uppercase">
                        {turma?.categoria || 'Geral'}
                      </span>
                    </div>

                    {/* Avatar Central do Atleta */}
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-amber-400 p-0.5 shadow-lg group-hover:scale-105 transition-transform">
                      <div className="w-full h-full rounded-[14px] bg-slate-900 flex flex-col items-center justify-center">
                        <span className="text-lg font-black text-white">{aluno.nome.slice(0, 2).toUpperCase()}</span>
                        <span className="text-[9px] font-bold text-emerald-400">{age} ANOS</span>
                      </div>
                    </div>

                    {/* Badge Status Matrícula */}
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        aluno.status === 'Ativo'
                          ? 'bg-emerald-500 text-slate-950'
                          : aluno.status === 'Bolsista'
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-600 text-slate-200'
                      }`}
                    >
                      {aluno.status}
                    </span>
                  </div>

                  <div className="text-center mt-3">
                    <h3 className="font-black text-base tracking-tight text-white truncate">{aluno.nome}</h3>
                    <p className="text-[11px] text-slate-300 truncate">
                      {aluno.apelido ? `"${aluno.apelido}" • ` : ''}
                      {aluno.posicao} • Unif. {aluno.uniforme}
                    </p>
                  </div>
                </div>

                {/* Atributos / Estatísticas Rápidas */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-2xl border border-slate-100">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Freq.</span>
                      <span className="text-xs font-black text-slate-800">{pctFreq}%</span>
                    </div>
                    <div className="border-x border-slate-200">
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Atestado</span>
                      <span
                        className={`text-xs font-black ${
                          aluno.atestadoMedico === 'Ok' ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {aluno.atestadoMedico}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase">Tipo Sang.</span>
                      <span className="text-xs font-black text-slate-800">{aluno.tipoSanguineo}</span>
                    </div>
                  </div>

                  <div className="text-xs space-y-1">
                    <p className="text-slate-600 truncate">
                      <strong>Resp:</strong> {resp?.nome}
                    </p>
                    <p className="text-slate-500 flex items-center justify-between">
                      <span>{resp?.whatsapp}</span>
                      {irmaos.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                          +{irmaos.length} irmão(s)
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Status Financeiro + Ações */}
                  <div className="pt-2 border-t border-slate-100 space-y-2.5">
                    {atrasadas.length > 0 ? (
                      <div className="px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-extrabold flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {atrasadas.length} em atraso
                        </span>
                        <span>{Math.max(...atrasadas.map((a) => a.diasAtraso))}d</span>
                      </div>
                    ) : (
                      <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Mensalidades em Dia
                      </div>
                    )}

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setProntuarioAlunoId(aluno.id);
                          setProntuarioTab('dados');
                        }}
                        className="flex-1 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        Prontuário
                      </button>
                      <button
                        onClick={() => openEditAlunoModal(aluno)}
                        title="Editar"
                        className="p-2 rounded-xl bg-slate-100 hover:bg-blue-100 text-slate-700 hover:text-blue-700 transition"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(aluno.id)}
                        title="Excluir"
                        className="p-2 rounded-xl bg-slate-100 hover:bg-red-100 text-slate-700 hover:text-red-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VISUALIZAÇÃO EM TABELA ADMINISTRATIVA */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                  <th className="py-3.5 px-4">Atleta</th>
                  <th className="py-3.5 px-4">Categoria / Turma</th>
                  <th className="py-3.5 px-4">Responsável & WhatsApp</th>
                  <th className="py-3.5 px-4">Financeiro</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredAlunos.map((aluno) => {
                  const resp = db.responsaveis.find((r) => r.id === aluno.responsavelId);
                  const turma = db.turmas.find((t) => t.id === aluno.turmaId);
                  const atrasadas = processedMensalidades.filter(
                    (m) => m.alunoId === aluno.id && m.computedStatus === 'Atrasado'
                  );
                  return (
                    <tr key={aluno.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{aluno.nome}</td>
                      <td className="py-3.5 px-4">{turma?.categoria}</td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold">{resp?.nome}</p>
                        <p className="text-xs text-slate-500">{resp?.whatsapp}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        {atrasadas.length > 0 ? (
                          <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                            {atrasadas.length} atraso ({Math.max(...atrasadas.map((a) => a.diasAtraso))}d)
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                            Em Dia
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">{aluno.status}</td>
                      <td className="py-3.5 px-4 text-right space-x-1">
                        <button
                          onClick={() => {
                            setProntuarioAlunoId(aluno.id);
                            setProntuarioTab('dados');
                          }}
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => openEditAlunoModal(aluno)} className="p-2 rounded-lg bg-blue-50 text-blue-700">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button onClick={() => setConfirmDeleteId(aluno.id)} className="p-2 rounded-lg bg-red-50 text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL CONFIRMAÇÃO DE EXCLUSÃO */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-black text-slate-900">Confirmar Exclusão</h3>
            <p className="text-sm text-slate-600 mt-2">
              Deseja realmente excluir este atleta e todo o seu histórico de mensalidades e frequências? Se desejar manter o
              histórico, recomendamos editar o status para <strong>Trancado</strong>.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <button onClick={() => setConfirmDeleteId(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold">
                Cancelar
              </button>
              <button onClick={() => handleDeleteAluno(confirmDeleteId)} className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-bold">
                Excluir Definitivamente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CADASTRO / EDIÇÃO DE ALUNO E RESPONSÁVEL */}
      {formModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-black text-slate-900">
                {editingAluno ? 'Editar Cadastro do Atleta' : 'Nova Matrícula — Atleta & Responsável'}
              </h3>
              <button onClick={() => setFormModalOpen(false)} className="p-2 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAluno} className="space-y-6 mt-5">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-3">
                  1. Dados Esportivos & Médicos do Atleta
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nome Completo *</label>
                    <input
                      type="text"
                      required
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Apelido em Campo</label>
                    <input
                      type="text"
                      value={formData.apelido}
                      onChange={(e) => setFormData({ ...formData, apelido: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Data de Nascimento *</label>
                    <input
                      type="date"
                      required
                      value={formData.dataNascimento}
                      onChange={(e) => setFormData({ ...formData, dataNascimento: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                    <span className="text-[11px] text-emerald-600 font-semibold">
                      Idade: {calculateAge(formData.dataNascimento)} anos • Sugestão: {suggestCategory(formData.dataNascimento)}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Turma / Categoria *</label>
                    <select
                      value={formData.turmaId}
                      onChange={(e) => setFormData({ ...formData, turmaId: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      {db.turmas.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.categoria} - {t.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Posição Preferencial</label>
                    <select
                      value={formData.posicao}
                      onChange={(e) => setFormData({ ...formData, posicao: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option>Goleiro</option>
                      <option>Zagueiro</option>
                      <option>Lateral</option>
                      <option>Meio-campo</option>
                      <option>Atacante</option>
                      <option>Em avaliação</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tamanho Uniforme</label>
                    <select
                      value={formData.uniforme}
                      onChange={(e) => setFormData({ ...formData, uniforme: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option>08 Infantil</option>
                      <option>10 Infantil</option>
                      <option>12 Infantil</option>
                      <option>14 Infantil</option>
                      <option>16 Infantil</option>
                      <option>P Adulto</option>
                      <option>M Adulto</option>
                      <option>G Adulto</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Status Matrícula</label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="Ativo">Ativo</option>
                      <option value="Bolsista">Bolsista</option>
                      <option value="Trancado">Trancado</option>
                      <option value="Inativo">Inativo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dia Vencimento Mensal</label>
                    <select
                      value={formData.diaVencimento}
                      onChange={(e) => setFormData({ ...formData, diaVencimento: Number(e.target.value) })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value={5}>Todo dia 05</option>
                      <option value={10}>Todo dia 10</option>
                      <option value={15}>Todo dia 15</option>
                      <option value={20}>Todo dia 20</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Atestado Médico</label>
                    <select
                      value={formData.atestadoMedico}
                      onChange={(e) => setFormData({ ...formData, atestadoMedico: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                    >
                      <option value="Ok">Entregue / Apto (Ok)</option>
                      <option value="Pendente">Pendente de Entrega</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Tipo Sanguíneo</label>
                    <input
                      type="text"
                      value={formData.tipoSanguineo}
                      onChange={(e) => setFormData({ ...formData, tipoSanguineo: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Alergias / Restrições</label>
                    <input
                      type="text"
                      value={formData.alergias}
                      onChange={(e) => setFormData({ ...formData, alergias: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-bold text-slate-700 mb-1">Observações Técnicas / Comportamentais</label>
                    <input
                      type="text"
                      value={formData.obsTecnicas}
                      onChange={(e) => setFormData({ ...formData, obsTecnicas: e.target.value })}
                      placeholder="Ex: Destro, boa velocidade, destaque no passe..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700">2. Responsável Financeiro & Contato</h4>
                  {!editingAluno && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setRespMode('novo')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold ${
                          respMode === 'novo' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Novo Responsável
                      </button>
                      <button
                        type="button"
                        onClick={() => setRespMode('existente')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold ${
                          respMode === 'existente' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        Vincular Irmão (Resp. Existente)
                      </button>
                    </div>
                  )}
                </div>

                {respMode === 'existente' && !editingAluno ? (
                  <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200">
                    <label className="block text-xs font-bold text-indigo-900 mb-1">
                      Selecione o Responsável já cadastrado (Desconto automático de {db.config.descontoIrmaosPercent}% para irmãos):
                    </label>
                    <select
                      value={selectedRespId}
                      onChange={(e) => setSelectedRespId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-indigo-200 text-sm bg-white"
                    >
                      {db.responsaveis.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.nome} — WhatsApp: {r.whatsapp} (CPF: {r.cpf || 'N/I'})
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1">Nome Completo do Responsável *</label>
                      <input
                        type="text"
                        required
                        value={formData.respNome}
                        onChange={(e) => setFormData({ ...formData, respNome: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Parentesco</label>
                      <select
                        value={formData.respParentesco}
                        onChange={(e) => setFormData({ ...formData, respParentesco: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                      >
                        <option>Pai</option>
                        <option>Mãe</option>
                        <option>Avô/Avó</option>
                        <option>Outro</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Principal *</label>
                      <input
                        type="text"
                        required
                        placeholder="(61) 99999-9999"
                        value={formData.respWhatsapp}
                        onChange={(e) => setFormData({ ...formData, respWhatsapp: maskPhone(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Emergência</label>
                      <input
                        type="text"
                        placeholder="(61) 98888-8888"
                        value={formData.respEmergencia}
                        onChange={(e) => setFormData({ ...formData, respEmergencia: maskPhone(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">CPF (para recibos)</label>
                      <input
                        type="text"
                        placeholder="000.000.000-00"
                        value={formData.respCpf}
                        onChange={(e) => setFormData({ ...formData, respCpf: maskCPF(e.target.value) })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-xs font-bold text-slate-700 mb-1">Endereço Completo</label>
                      <input
                        type="text"
                        value={formData.respEndereco}
                        onChange={(e) => setFormData({ ...formData, respEndereco: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                )}

                {!editingAluno && (
                  <label className="flex items-center gap-2.5 mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.gerarMensalidadeInicial}
                      onChange={(e) => setFormData({ ...formData, gerarMensalidadeInicial: e.target.checked })}
                      className="w-4 h-4 accent-emerald-600"
                    />
                    <span className="text-xs font-bold text-emerald-900">
                      Gerar automaticamente a mensalidade deste mês ({formatCurrency(db.config.mensalidadePadrao)}) ao concluir matrícula
                    </span>
                  </label>
                )}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFormModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md"
                >
                  {editingAluno ? 'Salvar Alterações' : 'Concluir Matrícula'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PRONTUÁRIO INDIVIDUAL DO ALUNO */}
      {prontuarioAluno && (
        <ProntuarioModal
          aluno={prontuarioAluno}
          db={db}
          processedMensalidades={processedMensalidades}
          tab={prontuarioTab}
          setTab={setProntuarioTab}
          onClose={() => setProntuarioAlunoId(null)}
          openWhatsAppAndLog={openWhatsAppAndLog}
        />
      )}
    </div>
  );
}

// ============================================================================
// PRONTUÁRIO INDIVIDUAL DO ATLETA (SUB-COMPONENTE)
// ============================================================================
function ProntuarioModal({ aluno, db, processedMensalidades, tab, setTab, onClose, openWhatsAppAndLog }) {
  const resp = db.responsaveis.find((r) => r.id === aluno.responsavelId);
  const turma = db.turmas.find((t) => t.id === aluno.turmaId);
  const irmaos = db.alunos.filter((a) => a.responsavelId === aluno.responsavelId && a.id !== aluno.id);
  const mensalidadesAluno = processedMensalidades.filter((m) => m.alunoId === aluno.id);
  const extrasAluno = db.lancamentosExtras.filter((e) => e.alunoId === aluno.id);
  const freqAluno = db.frequencias.filter((f) => f.alunoId === aluno.id).sort((a, b) => b.data.localeCompare(a.data));
  const msgsAluno = db.historicoMensagens.filter((m) => m.alunoId === aluno.id || m.responsavelId === resp?.id);

  const presencas = freqAluno.filter((f) => f.status === 'Presente' || f.status === 'Justificada').length;
  const pctFreq = freqAluno.length > 0 ? Math.round((presencas / freqAluno.length) * 100) : 100;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden my-8">
        <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pitch-lines-bg">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 to-amber-400 text-slate-950 font-black text-xl flex flex-col items-center justify-center shadow-lg">
              <span>{aluno.nome.slice(0, 2).toUpperCase()}</span>
              <span className="text-[10px] font-black">{POSICAO_SIGLA[aluno.posicao] || 'ATL'}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black">{aluno.nome}</h3>
                {aluno.apelido && (
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-bold">"{aluno.apelido}"</span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {turma?.categoria} ({turma?.nome}) • {calculateAge(aluno.dataNascimento)} anos • Posição: {aluno.posicao}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 self-end sm:self-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex border-b border-slate-200 bg-slate-50 px-4 overflow-x-auto">
          {[
            { id: 'dados', label: 'Ficha & Médica' },
            { id: 'financeiro', label: `Financeiro (${mensalidadesAluno.length})` },
            { id: 'frequencia', label: `Frequência (${pctFreq}%)` },
            { id: 'mensagens', label: `WhatsApp Logs (${msgsAluno.length})` },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-3 text-xs font-bold border-b-2 whitespace-nowrap transition ${
                tab === t.id ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-6 max-h-[65vh] overflow-y-auto space-y-5">
          {tab === 'dados' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                <h4 className="text-xs font-black uppercase text-slate-400">Dados do Atleta & Saúde</h4>
                <p className="text-sm">
                  <strong>Nascimento:</strong> {formatDateBR(aluno.dataNascimento)}
                </p>
                <p className="text-sm">
                  <strong>Uniforme:</strong> {aluno.uniforme}
                </p>
                <p className="text-sm">
                  <strong>Tipo Sanguíneo:</strong> {aluno.tipoSanguineo} • <strong>Alergias:</strong> {aluno.alergias}
                </p>
                <p className="text-sm">
                  <strong>Atestado Médico:</strong>{' '}
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold ${
                      aluno.atestadoMedico === 'Ok' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {aluno.atestadoMedico}
                  </span>
                </p>
                <p className="text-sm">
                  <strong>Avaliação Técnica:</strong> {aluno.obsTecnicas || 'Sem observações registradas.'}
                </p>
              </div>

              <div className="space-y-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                <h4 className="text-xs font-black uppercase text-slate-400">Responsável Financeiro</h4>
                <p className="text-sm">
                  <strong>Nome:</strong> {resp?.nome} ({resp?.parentesco})
                </p>
                <p className="text-sm">
                  <strong>CPF:</strong> {resp?.cpf || 'Não informado'}
                </p>
                <p className="text-sm">
                  <strong>WhatsApp:</strong> {resp?.whatsapp}
                </p>
                {resp?.whatsappEmergencia && (
                  <p className="text-sm">
                    <strong>Emergência:</strong> {resp?.whatsappEmergencia}
                  </p>
                )}
                <p className="text-sm">
                  <strong>Endereço:</strong> {resp?.endereco || '-'}
                </p>
                {irmaos.length > 0 && (
                  <div className="pt-2 border-t border-slate-200">
                    <p className="text-xs font-bold text-indigo-700">
                      Irmãos vinculados: {irmaos.map((i) => i.nome).join(', ')}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'financeiro' && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-800">Histórico de Mensalidades</h4>
              <div className="space-y-2">
                {mensalidadesAluno.map((m) => (
                  <div
                    key={m.id}
                    className="p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div>
                      <span className="font-bold text-sm text-slate-900">Competência {m.competencia}</span>
                      <p className="text-xs text-slate-500">Vencimento: {formatDateBR(m.dataVencimento)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-black text-sm">{formatCurrency(m.valorFinal)}</span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          m.computedStatus === 'Pago'
                            ? 'bg-emerald-100 text-emerald-700'
                            : m.computedStatus === 'Atrasado'
                            ? 'bg-red-100 text-red-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {m.computedStatus === 'Atrasado' ? `Atrasado (${m.diasAtraso}d)` : m.computedStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {extrasAluno.length > 0 && (
                <>
                  <h4 className="text-sm font-bold text-slate-800 pt-2">Taxas Extras & Uniformes</h4>
                  {extrasAluno.map((ex) => (
                    <div key={ex.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex justify-between text-xs">
                      <span>
                        {ex.descricao} ({formatDateBR(ex.data)})
                      </span>
                      <span className="font-bold">
                        {formatCurrency(ex.valor)} — {ex.status}
                      </span>
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {tab === 'frequencia' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-200">
                <span className="text-sm font-bold">Taxa Geral de Presença:</span>
                <span className="text-xl font-black text-emerald-600">
                  {pctFreq}% ({presencas}/{freqAluno.length} treinos)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {freqAluno.map((f) => (
                  <div key={f.id} className="p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                    <span className="font-semibold">{formatDateBR(f.data)}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        f.status === 'Presente'
                          ? 'bg-emerald-100 text-emerald-700'
                          : f.status === 'Justificada'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {f.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'mensagens' && (
            <div className="space-y-3">
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    const msg = `Olá, ${resp?.nome}! Aqui é da ${db.config.nomeEscolinha} falando sobre o atleta ${aluno.nome}. Tudo bem? ⚽`;
                    openWhatsAppAndLog({ responsavel: resp, aluno, tipo: 'Contato Direto Prontuário', mensagem: msg });
                  }}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  Iniciar Conversa no WhatsApp
                </button>
              </div>
              {msgsAluno.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">Nenhuma mensagem registrada para este responsável ainda.</p>
              ) : (
                msgsAluno.map((m) => (
                  <div key={m.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-emerald-700">{m.tipo}</span>
                      <span className="text-slate-400">{m.dataHora}</span>
                    </div>
                    <p className="text-xs text-slate-700 whitespace-pre-line">{m.mensagem}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. TURMAS & TREINOS (GRADE SEMANAL + VALIDAÇÃO DE CONFLITO)
// ============================================================================
function TurmasView({ db, setDb, showToast, onOpenChamada }) {
  const [viewMode, setViewMode] = useState('grade');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTurma, setEditingTurma] = useState(null);

  const [form, setForm] = useState({
    nome: '',
    categoria: 'Sub-11',
    dias: ['Seg', 'Qua'],
    horarioInicio: '17:00',
    horarioFim: '18:30',
    campo: db.config.campos[0] || 'Campo 1 - Gramado Oficial',
    treinador: db.config.treinadores[0] || 'Prof. Ricardo Almeida',
    limiteVagas: 20,
  });

  const openNewTurma = () => {
    setEditingTurma(null);
    setForm({
      nome: '',
      categoria: 'Sub-11',
      dias: ['Seg', 'Qua'],
      horarioInicio: '17:00',
      horarioFim: '18:30',
      campo: db.config.campos[0] || 'Campo 1 - Gramado Oficial',
      treinador: db.config.treinadores[0] || 'Prof. Ricardo Almeida',
      limiteVagas: 20,
    });
    setModalOpen(true);
  };

  const openEditTurma = (t) => {
    setEditingTurma(t);
    setForm({ ...t });
    setModalOpen(true);
  };

  const toggleDay = (dayId) => {
    setForm((prev) => ({
      ...prev,
      dias: prev.dias.includes(dayId) ? prev.dias.filter((d) => d !== dayId) : [...prev.dias, dayId],
    }));
  };

  const handleSaveTurma = (e) => {
    e.preventDefault();
    if (!form.nome.trim() || form.dias.length === 0) {
      showToast('Preencha o nome da turma e selecione pelo menos um dia da semana.', 'error');
      return;
    }
    if (form.horarioInicio >= form.horarioFim) {
      showToast('O horário de término deve ser maior que o horário de início.', 'error');
      return;
    }

    const conflito = db.turmas.find((t) => {
      if (editingTurma && t.id === editingTurma.id) return false;
      if (t.campo !== form.campo) return false;
      const diaComum = t.dias.some((d) => form.dias.includes(d));
      if (!diaComum) return false;
      return form.horarioInicio < t.horarioFim && form.horarioFim > t.horarioInicio;
    });

    if (conflito) {
      showToast(
        `Conflito de horário! A turma "${conflito.nome}" já utiliza ${conflito.campo} das ${conflito.horarioInicio} às ${conflito.horarioFim}.`,
        'error'
      );
      return;
    }

    if (editingTurma) {
      setDb((prev) => ({
        ...prev,
        turmas: prev.turmas.map((t) =>
          t.id === editingTurma.id ? { ...form, id: t.id, limiteVagas: Number(form.limiteVagas) } : t
        ),
      }));
      showToast('Turma atualizada com sucesso!');
    } else {
      setDb((prev) => ({
        ...prev,
        turmas: [...prev.turmas, { ...form, id: 't_' + Date.now(), limiteVagas: Number(form.limiteVagas) }],
      }));
      showToast('Nova turma criada na grade!');
    }
    setModalOpen(false);
  };

  const handleDeleteTurma = (id) => {
    const hasAlunos = db.alunos.some((a) => a.turmaId === id);
    if (hasAlunos) {
      showToast('Não é possível excluir uma turma que possui alunos matriculados.', 'error');
      return;
    }
    setDb((prev) => ({ ...prev, turmas: prev.turmas.filter((t) => t.id !== id) }));
    showToast('Turma removida.', 'warning');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Turmas & Grade de Treinos</h2>
          <p className="text-sm text-slate-500 mt-0.5">Organização por categoria, ocupação de vagas e campos sem conflitos</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="bg-white p-1 rounded-xl border border-slate-200 flex">
            <button
              onClick={() => setViewMode('grade')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'grade' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              Grade Semanal
            </button>
            <button
              onClick={() => setViewMode('lista')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'lista' ? 'bg-slate-900 text-white' : 'text-slate-600'
              }`}
            >
              Cards / Lotação
            </button>
          </div>
          <button
            onClick={openNewTurma}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nova Turma
          </button>
        </div>
      </div>

      {viewMode === 'grade' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {DAYS_OF_WEEK.map((day) => {
            const turmasDia = db.turmas
              .filter((t) => t.dias.includes(day.id))
              .sort((a, b) => a.horarioInicio.localeCompare(b.horarioInicio));
            return (
              <div key={day.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col">
                <div className="p-3.5 bg-slate-900 text-white rounded-t-2xl flex items-center justify-between">
                  <span className="font-bold text-sm">{day.label}</span>
                  <span className="text-xs bg-slate-800 px-2 py-0.5 rounded-full text-emerald-400 font-bold">
                    {turmasDia.length}
                  </span>
                </div>
                <div className="p-3 space-y-3 flex-1">
                  {turmasDia.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">Sem treinos</p>
                  ) : (
                    turmasDia.map((t) => {
                      const qtd = db.alunos.filter(
                        (a) => a.turmaId === t.id && (a.status === 'Ativo' || a.status === 'Bolsista')
                      ).length;
                      return (
                        <div key={t.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                              {t.categoria}
                            </span>
                            <span className="text-[11px] font-bold text-slate-600">
                              {t.horarioInicio} - {t.horarioFim}
                            </span>
                          </div>
                          <h4 className="font-bold text-xs text-slate-900">{t.nome}</h4>
                          <p className="text-[11px] text-slate-500">{t.campo}</p>
                          <div className="pt-1 flex items-center justify-between">
                            <span className="text-[10px] font-semibold text-slate-500">
                              {qtd}/{t.limiteVagas} vagas
                            </span>
                            <button
                              onClick={() => onOpenChamada(t.id)}
                              className="text-[11px] font-bold text-emerald-600 hover:underline"
                            >
                              Chamada →
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {db.turmas.map((t) => {
            const qtd = db.alunos.filter(
              (a) => a.turmaId === t.id && (a.status === 'Ativo' || a.status === 'Bolsista')
            ).length;
            const pct = Math.min(100, Math.round((qtd / t.limiteVagas) * 100));
            return (
              <div
                key={t.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-lg bg-slate-900 text-emerald-400 text-xs font-black">{t.categoria}</span>
                    <div className="flex gap-1">
                      <button onClick={() => openEditTurma(t)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600">
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDeleteTurma(t.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-lg font-black text-slate-900 mt-2">{t.nome}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    <strong>Dias:</strong> {t.dias.join(', ')} • <strong>Horário:</strong> {t.horarioInicio} às {t.horarioFim}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    <strong>Local:</strong> {t.campo}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    <strong>Treinador:</strong> {t.treinador}
                  </p>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-slate-600">Ocupação de Vagas</span>
                    <span className={pct >= 90 ? 'text-red-600' : 'text-emerald-600'}>
                      {qtd} / {t.limiteVagas} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${pct >= 90 ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <button
                    onClick={() => onOpenChamada(t.id)}
                    className="w-full mt-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
                  >
                    Abrir Lista de Chamada
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">{editingTurma ? 'Editar Turma' : 'Nova Turma / Categoria'}</h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTurma} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Categoria *</label>
                  <select
                    value={form.categoria}
                    onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option>Sub-07</option>
                    <option>Sub-09</option>
                    <option>Sub-11</option>
                    <option>Sub-13</option>
                    <option>Sub-15</option>
                    <option>Sub-17</option>
                    <option>Feminino</option>
                    <option>Goleiros</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Limite de Vagas *</label>
                  <input
                    type="number"
                    min="5"
                    max="60"
                    value={form.limiteVagas}
                    onChange={(e) => setForm({ ...form, limiteVagas: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nome da Turma *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Sub-11 Manhã / Formação"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Dias de Treino *</label>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((d) => (
                    <button
                      type="button"
                      key={d.id}
                      onClick={() => toggleDay(d.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                        form.dias.includes(d.id)
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {d.id}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Horário Início *</label>
                  <input
                    type="time"
                    value={form.horarioInicio}
                    onChange={(e) => setForm({ ...form, horarioInicio: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Horário Término *</label>
                  <input
                    type="time"
                    value={form.horarioFim}
                    onChange={(e) => setForm({ ...form, horarioFim: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Campo / Quadra *</label>
                <select
                  value={form.campo}
                  onChange={(e) => setForm({ ...form, campo: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {db.config.campos.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Treinador Responsável *</label>
                <select
                  value={form.treinador}
                  onChange={(e) => setForm({ ...form, treinador: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {db.config.treinadores.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold">
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold">
                  Salvar Turma
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. CHAMADA / FREQUÊNCIA DIGITAL
// ============================================================================
function ChamadaView({ db, setDb, selectedTurmaId, setSelectedTurmaId, selectedDate, setSelectedDate, showToast }) {
  const turmaId = selectedTurmaId || db.turmas[0]?.id || '';
  const turma = db.turmas.find((t) => t.id === turmaId);
  const alunosTurma = db.alunos.filter((a) => a.turmaId === turmaId && (a.status === 'Ativo' || a.status === 'Bolsista'));

  const getStudentStatus = (alunoId) => {
    const found = db.frequencias.find((f) => f.turmaId === turmaId && f.data === selectedDate && f.alunoId === alunoId);
    return found ? found.status : null;
  };

  const handleSetPresence = (alunoId, status) => {
    setDb((prev) => {
      const existingIdx = prev.frequencias.findIndex(
        (f) => f.turmaId === turmaId && f.data === selectedDate && f.alunoId === alunoId
      );
      const updated = [...prev.frequencias];
      if (existingIdx >= 0) {
        updated[existingIdx] = { ...updated[existingIdx], status };
      } else {
        updated.push({
          id: 'f_' + Date.now() + Math.random().toString(36).slice(2, 5),
          data: selectedDate,
          turmaId,
          alunoId,
          status,
        });
      }
      return { ...prev, frequencias: updated };
    });
  };

  const handleMarkAllPresent = () => {
    alunosTurma.forEach((a) => handleSetPresence(a.id, 'Presente'));
    showToast(`Presença confirmada para todos os ${alunosTurma.length} atletas!`);
  };

  const presentesCount = alunosTurma.filter((a) => getStudentStatus(a.id) === 'Presente').length;
  const faltasCount = alunosTurma.filter((a) => getStudentStatus(a.id) === 'Falta').length;
  const justCount = alunosTurma.filter((a) => getStudentStatus(a.id) === 'Justificada').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Chamada & Frequência Digital</h2>
          <p className="text-sm text-slate-500 mt-0.5">Registro rápido em campo com detecção automática de faltas seguidas</p>
        </div>
        <button
          onClick={handleMarkAllPresent}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm"
        >
          <CheckCircle2 className="w-4 h-4" />
          Marcar Todos Presentes
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Selecione a Turma</label>
          <select
            value={turmaId}
            onChange={(e) => setSelectedTurmaId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold bg-white"
          >
            {db.turmas.map((t) => (
              <option key={t.id} value={t.id}>
                {t.categoria} — {t.nome} ({t.dias.join('/')})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Data do Treino</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold"
          />
        </div>

        <div className="flex items-center justify-around bg-slate-50 rounded-xl p-2 border border-slate-200/70">
          <div className="text-center">
            <span className="block text-lg font-black text-emerald-600">{presentesCount}</span>
            <span className="text-[11px] font-bold text-slate-500">Presentes</span>
          </div>
          <div className="text-center">
            <span className="block text-lg font-black text-red-600">{faltasCount}</span>
            <span className="text-[11px] font-bold text-slate-500">Faltas</span>
          </div>
          <div className="text-center">
            <span className="block text-lg font-black text-amber-600">{justCount}</span>
            <span className="text-[11px] font-bold text-slate-500">Justificadas</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="p-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-sm">
              {turma?.nome} ({turma?.categoria})
            </h3>
            <p className="text-xs text-slate-400">
              {turma?.campo} • {turma?.treinador}
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-400">Data: {formatDateBR(selectedDate)}</span>
        </div>

        <div className="divide-y divide-slate-100">
          {alunosTurma.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-500">Nenhum atleta ativo matriculado nesta turma.</p>
          ) : (
            alunosTurma.map((aluno) => {
              const status = getStudentStatus(aluno.id);
              return (
                <div
                  key={aluno.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 font-black flex items-center justify-center text-xs">
                      {POSICAO_SIGLA[aluno.posicao] || 'ATL'}
                    </div>
                    <div>
                      <p className="font-bold text-sm text-slate-900">{aluno.nome}</p>
                      <p className="text-xs text-slate-500">
                        {aluno.posicao} • Uniforme {aluno.uniforme}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSetPresence(aluno.id, 'Presente')}
                      className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                        status === 'Presente'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                      Presente
                    </button>

                    <button
                      onClick={() => handleSetPresence(aluno.id, 'Falta')}
                      className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                        status === 'Falta'
                          ? 'bg-red-600 text-white border-red-600 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-red-50'
                      }`}
                    >
                      <X className="w-4 h-4" />
                      Falta
                    </button>

                    <button
                      onClick={() => handleSetPresence(aluno.id, 'Justificada')}
                      className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 ${
                        status === 'Justificada'
                          ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50'
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      Justificada
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. MENSALIDADES & FINANCEIRO (BAIXAS COM CELEBRAÇÃO, LOTE, TAXAS EXTRAS, RECIBOS)
// ============================================================================
function FinanceiroView({
  db,
  setDb,
  processedMensalidades,
  showToast,
  triggerGoalCelebration,
  buildWhatsappMessage,
  openWhatsAppAndLog,
}) {
  const [subTab, setSubTab] = useState('mensalidades');
  const [filterStatus, setFilterStatus] = useState('Todos');
  const [filterCompetencia, setFilterCompetencia] = useState('Todas');
  const [search, setSearch] = useState('');

  const [baixaModal, setBaixaModal] = useState(null);
  const [baixaForm, setBaixaForm] = useState({
    dataPagamento: TODAY_STR,
    formaPagamento: 'PIX',
    valorPago: 0,
  });

  const [extraModalOpen, setExtraModalOpen] = useState(false);
  const [extraForm, setExtraForm] = useState({
    alunoId: db.alunos[0]?.id || '',
    descricao: 'Kit Uniforme Oficial',
    valor: 135,
    status: 'Pago',
    formaPagamento: 'PIX',
  });

  const [reciboModal, setReciboModal] = useState(null);

  const competencias = useMemo(() => {
    const set = new Set(processedMensalidades.map((m) => m.competencia));
    return Array.from(set).sort().reverse();
  }, [processedMensalidades]);

  const filteredMensalidades = useMemo(() => {
    return processedMensalidades
      .filter((m) => {
        const aluno = db.alunos.find((a) => a.id === m.alunoId);
        const resp = db.responsaveis.find((r) => r.id === m.responsavelId);
        const q = search.toLowerCase();
        const matchQ = !q || (aluno?.nome || '').toLowerCase().includes(q) || (resp?.nome || '').toLowerCase().includes(q);
        const matchComp = filterCompetencia === 'Todas' || m.competencia === filterCompetencia;
        const matchSt =
          filterStatus === 'Todos' ||
          (filterStatus === 'Atrasado' && m.computedStatus === 'Atrasado') ||
          (filterStatus === 'Pago' && m.computedStatus === 'Pago') ||
          (filterStatus === 'A Vencer' && (m.computedStatus === 'A Vencer' || m.computedStatus === 'Vence em Breve'));
        return matchQ && matchComp && matchSt;
      })
      .sort((a, b) => b.diasAtraso - a.diasAtraso);
  }, [processedMensalidades, db.alunos, db.responsaveis, search, filterCompetencia, filterStatus]);

  const openBaixa = (m) => {
    setBaixaModal(m);
    setBaixaForm({
      dataPagamento: TODAY_STR,
      formaPagamento: 'PIX',
      valorPago: m.valorFinal,
    });
  };

  const confirmBaixa = (e) => {
    e.preventDefault();
    const aluno = db.alunos.find((a) => a.id === baixaModal.alunoId);
    setDb((prev) => ({
      ...prev,
      mensalidades: prev.mensalidades.map((item) =>
        item.id === baixaModal.id
          ? {
              ...item,
              status: 'Pago',
              dataPagamento: baixaForm.dataPagamento,
              formaPagamento: baixaForm.formaPagamento,
              valorPago: Number(baixaForm.valorPago),
              multaJuros: baixaModal.multaJuros,
            }
          : item
      ),
    }));
    triggerGoalCelebration(aluno?.nome || 'Atleta', baixaForm.valorPago);
    setBaixaModal(null);
  };

  const handleGenerateNextMonthBatch = () => {
    const nextDate = addDays(TODAY_STR, 30);
    const nextComp = nextDate.slice(0, 7);
    const ativos = db.alunos.filter((a) => a.status === 'Ativo' || a.status === 'Bolsista');

    let created = 0;
    const newItems = [...db.mensalidades];

    ativos.forEach((aluno) => {
      const exists = newItems.some((m) => m.alunoId === aluno.id && m.competencia === nextComp);
      if (!exists) {
        const irmaosCount = ativos.filter((a) => a.responsavelId === aluno.responsavelId).length;
        const base = Number(db.config.mensalidadePadrao || 160);
        let desc = 0;
        if (aluno.status === 'Bolsista') desc = base * 0.5;
        else if (irmaosCount > 1) desc = Number(((base * Number(db.config.descontoIrmaosPercent || 0)) / 100).toFixed(2));

        const dayStr = String(aluno.diaVencimento || 10).padStart(2, '0');
        newItems.push({
          id: 'm_' + Date.now() + '_' + aluno.id,
          alunoId: aluno.id,
          responsavelId: aluno.responsavelId,
          competencia: nextComp,
          valorOriginal: base,
          desconto: desc,
          dataVencimento: `${nextComp}-${dayStr}`,
          dataPagamento: null,
          formaPagamento: null,
          status: 'A Vencer',
        });
        created++;
      }
    });

    if (created === 0) {
      showToast(`As mensalidades de ${nextComp} já foram geradas para todos os ativos.`, 'warning');
    } else {
      setDb((prev) => ({ ...prev, mensalidades: newItems }));
      showToast(`${created} mensalidades geradas com sucesso para ${nextComp}!`);
    }
  };

  const handleSaveExtra = (e) => {
    e.preventDefault();
    setDb((prev) => ({
      ...prev,
      lancamentosExtras: [
        {
          id: 'ex_' + Date.now(),
          alunoId: extraForm.alunoId,
          descricao: extraForm.descricao,
          valor: Number(extraForm.valor),
          data: TODAY_STR,
          status: extraForm.status,
          formaPagamento: extraForm.status === 'Pago' ? extraForm.formaPagamento : null,
        },
        ...prev.lancamentosExtras,
      ],
    }));
    setExtraModalOpen(false);
    showToast('Lançamento avulso registrado!');
  };

  const totalPago = processedMensalidades.filter((m) => m.computedStatus === 'Pago').reduce((s, m) => s + m.valorFinal, 0);
  const totalAberto = processedMensalidades
    .filter((m) => m.computedStatus === 'A Vencer' || m.computedStatus === 'Vence em Breve')
    .reduce((s, m) => s + m.valorFinal, 0);
  const totalAtrasado = processedMensalidades.filter((m) => m.computedStatus === 'Atrasado').reduce((s, m) => s + m.valorFinal, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Mensalidades & Financeiro</h2>
          <p className="text-sm text-slate-500 mt-0.5">Cálculo automático de multas/juros, baixas, recibos e cobranças</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleGenerateNextMonthBatch}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm"
          >
            <RefreshCw className="w-4 h-4 text-emerald-400" />
            Gerar Lote Próximo Mês
          </button>
          <button
            onClick={() => setExtraModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Lançar Uniforme / Taxa Extra
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-bold text-emerald-700 uppercase">Total Recebido (Baixado)</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{formatCurrency(totalPago)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-bold text-blue-700 uppercase">A Vencer (Em Aberto)</span>
          <p className="text-2xl font-black text-blue-600 mt-1">{formatCurrency(totalAberto)}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-bold text-red-700 uppercase">Inadimplência (Com Multa/Juros)</span>
          <p className="text-2xl font-black text-red-600 mt-1">{formatCurrency(totalAtrasado)}</p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200 pb-2">
        {[
          { id: 'mensalidades', label: 'Controle de Mensalidades' },
          { id: 'extras', label: `Uniformes & Taxas Extras (${db.lancamentosExtras.length})` },
          { id: 'graficos', label: 'Gráficos por Categoria' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === t.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'mensalidades' && (
        <>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar atleta ou responsável..."
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="Todos">Todos os Status</option>
              <option value="Atrasado">Atrasados (Vermelho)</option>
              <option value="A Vencer">A Vencer / Vence Hoje</option>
              <option value="Pago">Pagos (Verde)</option>
            </select>

            <select
              value={filterCompetencia}
              onChange={(e) => setFilterCompetencia(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="Todas">Todas Competências</option>
              {competencias.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                    <th className="py-3.5 px-4">Atleta / Responsável</th>
                    <th className="py-3.5 px-4">Mês Ref.</th>
                    <th className="py-3.5 px-4">Vencimento</th>
                    <th className="py-3.5 px-4">Valor Atualizado</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredMensalidades.map((m) => {
                    const aluno = db.alunos.find((a) => a.id === m.alunoId);
                    const resp = db.responsaveis.find((r) => r.id === m.responsavelId);
                    return (
                      <tr key={m.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{aluno?.nome}</p>
                          <p className="text-xs text-slate-500">Resp: {resp?.nome}</p>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">{m.competencia}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-medium">{formatDateBR(m.dataVencimento)}</span>
                          {m.computedStatus === 'Atrasado' && (
                            <span className="block text-[11px] font-bold text-red-600">{m.diasAtraso} dia(s) em atraso</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-black text-slate-900">{formatCurrency(m.valorFinal)}</span>
                          {m.multaJuros > 0 && (
                            <span className="block text-[10px] text-red-600">
                              Base {formatCurrency(m.valorOriginal)} + {formatCurrency(m.multaJuros)} encargos
                            </span>
                          )}
                          {m.desconto > 0 && (
                            <span className="block text-[10px] text-emerald-600">Desconto: -{formatCurrency(m.desconto)}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          {m.computedStatus === 'Pago' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Pago ({m.formaPagamento})
                            </span>
                          ) : m.computedStatus === 'Atrasado' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Atrasado
                            </span>
                          ) : m.computedStatus === 'Vence em Breve' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                              <Clock className="w-3.5 h-3.5" />
                              {m.diasParaVencer === 0 ? 'Vence Hoje' : `Vence em ${m.diasParaVencer}d`}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
                              A Vencer
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {m.computedStatus !== 'Pago' ? (
                              <>
                                <button
                                  onClick={() => openBaixa(m)}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs"
                                >
                                  Dar Baixa
                                </button>
                                <button
                                  onClick={() => {
                                    const tpl =
                                      m.computedStatus === 'Atrasado' ? db.config.templates.atraso : db.config.templates.lembrete;
                                    const msg = buildWhatsappMessage(tpl, { aluno, responsavel: resp, mensalidade: m });
                                    openWhatsAppAndLog({ responsavel: resp, aluno, tipo: 'Cobrança Financeira', mensagem: msg });
                                  }}
                                  title="Enviar Cobrança no WhatsApp"
                                  className="p-2 rounded-lg bg-green-50 hover:bg-green-100 text-green-700"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                </button>
                              </>
                            ) : (
                              <button
                                onClick={() => setReciboModal({ mensalidade: m, aluno, resp })}
                                className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1"
                              >
                                <FileText className="w-3.5 h-3.5" />
                                Recibo
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {subTab === 'extras' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase text-slate-500">
                <th className="py-3.5 px-4">Atleta</th>
                <th className="py-3.5 px-4">Descrição (Uniforme / Evento)</th>
                <th className="py-3.5 px-4">Data</th>
                <th className="py-3.5 px-4">Valor</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {db.lancamentosExtras.map((ex) => {
                const aluno = db.alunos.find((a) => a.id === ex.alunoId);
                return (
                  <tr key={ex.id}>
                    <td className="py-3.5 px-4 font-bold">{aluno?.nome}</td>
                    <td className="py-3.5 px-4">{ex.descricao}</td>
                    <td className="py-3.5 px-4">{formatDateBR(ex.data)}</td>
                    <td className="py-3.5 px-4 font-black">{formatCurrency(ex.valor)}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          ex.status === 'Pago' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ex.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {ex.status !== 'Pago' && (
                        <button
                          onClick={() => {
                            setDb((prev) => ({
                              ...prev,
                              lancamentosExtras: prev.lancamentosExtras.map((item) =>
                                item.id === ex.id ? { ...item, status: 'Pago', formaPagamento: 'PIX' } : item
                              ),
                            }));
                            triggerGoalCelebration(aluno?.nome || 'Atleta', ex.valor);
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold"
                        >
                          Baixar PIX
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {subTab === 'graficos' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900">Receita por Categoria</h3>
            {db.turmas.map((t) => {
              const alunosCat = db.alunos.filter((a) => a.turmaId === t.id).map((a) => a.id);
              const pagoCat = processedMensalidades
                .filter((m) => alunosCat.includes(m.alunoId) && m.computedStatus === 'Pago')
                .reduce((s, m) => s + m.valorFinal, 0);
              const maxVal = Math.max(totalPago, 1);
              const pct = Math.round((pagoCat / maxVal) * 100);
              return (
                <div key={t.id}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>
                      {t.categoria} — {t.nome}
                    </span>
                    <span className="text-emerald-600">
                      {formatCurrency(pagoCat)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900">Distribuição por Forma de Pagamento</h3>
            {['PIX', 'Cartão de Crédito', 'Cartão de Débito', 'Dinheiro', 'Boleto'].map((fp) => {
              const valFp = processedMensalidades
                .filter((m) => m.computedStatus === 'Pago' && m.formaPagamento === fp)
                .reduce((s, m) => s + m.valorFinal, 0);
              const pct = totalPago > 0 ? Math.round((valFp / totalPago) * 100) : 0;
              return (
                <div key={fp}>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>{fp}</span>
                    <span>
                      {formatCurrency(valFp)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-slate-900 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {baixaModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-black text-slate-900">Registrar Pagamento</h3>
            <p className="text-xs text-slate-500 mt-1">
              Atleta: <strong>{db.alunos.find((a) => a.id === baixaModal.alunoId)?.nome}</strong> • Comp: {baixaModal.competencia}
            </p>
            <form onSubmit={confirmBaixa} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Data do Pagamento</label>
                <input
                  type="date"
                  required
                  value={baixaForm.dataPagamento}
                  onChange={(e) => setBaixaForm({ ...baixaForm, dataPagamento: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Forma de Pagamento</label>
                <select
                  value={baixaForm.formaPagamento}
                  onChange={(e) => setBaixaForm({ ...baixaForm, formaPagamento: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>PIX</option>
                  <option>Dinheiro</option>
                  <option>Cartão de Crédito</option>
                  <option>Cartão de Débito</option>
                  <option>Boleto</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Valor Recebido (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={baixaForm.valorPago}
                  onChange={(e) => setBaixaForm({ ...baixaForm, valorPago: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold"
                />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setBaixaModal(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold">
                  Confirmar Recebimento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {extraModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-black text-slate-900">Lançar Uniforme / Taxa Extra</h3>
            <form onSubmit={handleSaveExtra} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Atleta</label>
                <select
                  value={extraForm.alunoId}
                  onChange={(e) => setExtraForm({ ...extraForm, alunoId: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {db.alunos.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Descrição</label>
                <input
                  type="text"
                  required
                  value={extraForm.descricao}
                  onChange={(e) => setExtraForm({ ...extraForm, descricao: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Valor (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={extraForm.valor}
                    onChange={(e) => setExtraForm({ ...extraForm, valor: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Status</label>
                  <select
                    value={extraForm.status}
                    onChange={(e) => setExtraForm({ ...extraForm, status: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="Pago">Pago</option>
                    <option value="Pendente">Pendente</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setExtraModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold">
                  Salvar Lançamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reciboModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="text-center border-b border-dashed border-slate-300 pb-4 flex flex-col items-center">
              <EscudoLogo config={db.config} size="md" />
              <h3 className="font-black text-lg text-slate-900 mt-2">{db.config.nomeEscolinha}</h3>
              <p className="text-xs text-slate-500">CNPJ: {db.config.cnpj}</p>
              <span className="inline-block mt-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                COMPROVANTE DE PAGAMENTO
              </span>
            </div>
            <div className="space-y-2 text-sm">
              <p>
                <strong>Responsável:</strong> {reciboModal.resp?.nome}
              </p>
              <p>
                <strong>CPF:</strong> {reciboModal.resp?.cpf || 'Não informado'}
              </p>
              <p>
                <strong>Atleta:</strong> {reciboModal.aluno?.nome}
              </p>
              <p>
                <strong>Competência:</strong> {reciboModal.mensalidade.competencia}
              </p>
              <p>
                <strong>Data Pagamento:</strong> {formatDateBR(reciboModal.mensalidade.dataPagamento)}
              </p>
              <p>
                <strong>Forma Pagamento:</strong> {reciboModal.mensalidade.formaPagamento}
              </p>
              <p className="text-lg font-black text-emerald-700 pt-2 border-t border-slate-100">
                Valor Pago: {formatCurrency(reciboModal.mensalidade.valorFinal)}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={() => {
                  const msg = buildWhatsappMessage(db.config.templates.recibo, {
                    aluno: reciboModal.aluno,
                    responsavel: reciboModal.resp,
                    mensalidade: reciboModal.mensalidade,
                  });
                  openWhatsAppAndLog({
                    responsavel: reciboModal.resp,
                    aluno: reciboModal.aluno,
                    tipo: 'Recibo de Pagamento',
                    mensagem: msg,
                  });
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                Enviar Recibo WhatsApp
              </button>
              <button
                onClick={() => setReciboModal(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 6. CENTRAL DE WHATSAPP (INDIVIDUAL INTELIGENTE & DISPARO EM MASSA GUIADO)
// ============================================================================
function WhatsAppCenterView({
  db,
  processedMensalidades,
  alunosFaltasConsecutivas,
  buildWhatsappMessage,
  openWhatsAppAndLog,
}) {
  const [mode, setMode] = useState('individual');
  const [indivFilter, setIndivFilter] = useState('atrasados');

  const [segFiltro, setSegFiltro] = useState('todos');
  const [segCategoria, setSegCategoria] = useState('Sub-11');
  const [segDia, setSegDia] = useState('Seg');
  const [selectedAlunoIds, setSelectedAlunoIds] = useState([]);
  const [massTemplateKey, setMassTemplateKey] = useState('chuva');
  const [massMessage, setMassMessage] = useState(db.config.templates.chuva);
  const [sentQueueIds, setSentQueueIds] = useState([]);

  const atrasadosList = processedMensalidades
    .filter((m) => m.computedStatus === 'Atrasado')
    .sort((a, b) => b.diasAtraso - a.diasAtraso);

  const lembretesList = processedMensalidades.filter((m) => m.computedStatus === 'Vence em Breve');

  const segmentedAlunos = useMemo(() => {
    const ativos = db.alunos.filter((a) => a.status === 'Ativo' || a.status === 'Bolsista');
    if (segFiltro === 'inadimplentes') {
      const idsAtraso = new Set(atrasadosList.map((m) => m.alunoId));
      return ativos.filter((a) => idsAtraso.has(a.id));
    }
    if (segFiltro === 'categoria') {
      return ativos.filter((a) => {
        const t = db.turmas.find((turma) => turma.id === a.turmaId);
        return t?.categoria === segCategoria;
      });
    }
    if (segFiltro === 'dia') {
      return ativos.filter((a) => {
        const t = db.turmas.find((turma) => turma.id === a.turmaId);
        return t?.dias.includes(segDia);
      });
    }
    return ativos;
  }, [db.alunos, db.turmas, segFiltro, segCategoria, segDia, atrasadosList]);

  useEffect(() => {
    setSelectedAlunoIds(segmentedAlunos.map((a) => a.id));
    setSentQueueIds([]);
  }, [segmentedAlunos]);

  const toggleSelectAluno = (id) => {
    setSelectedAlunoIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleSelectMassTemplate = (key) => {
    setMassTemplateKey(key);
    if (db.config.templates[key]) {
      setMassMessage(db.config.templates[key]);
    }
  };

  const insertVariable = (varStr) => {
    setMassMessage((prev) => prev + ' ' + varStr);
  };

  const queueAlunos = segmentedAlunos.filter((a) => selectedAlunoIds.includes(a.id));
  const nextInQueue = queueAlunos.find((a) => !sentQueueIds.includes(a.id));

  const handleSendNextInQueue = () => {
    if (!nextInQueue) return;
    const resp = db.responsaveis.find((r) => r.id === nextInQueue.responsavelId);
    const mens = atrasadosList.find((m) => m.alunoId === nextInQueue.id);
    const finalMsg = buildWhatsappMessage(massMessage, { aluno: nextInQueue, responsavel: resp, mensalidade: mens });
    openWhatsAppAndLog({
      responsavel: resp,
      aluno: nextInQueue,
      tipo: 'Disparo em Massa / Campanha',
      mensagem: finalMsg,
    });
    setSentQueueIds((prev) => [...prev, nextInQueue.id]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Central de WhatsApp</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Cobranças individuais inteligentes e fila de disparo em massa para responsáveis
          </p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
          <button
            onClick={() => setMode('individual')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              mode === 'individual' ? 'bg-emerald-600 text-white' : 'text-slate-600'
            }`}
          >
            Disparo Individual
          </button>
          <button
            onClick={() => setMode('massa')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              mode === 'massa' ? 'bg-emerald-600 text-white' : 'text-slate-600'
            }`}
          >
            Disparo em Massa
          </button>
          <button
            onClick={() => setMode('logs')}
            className={`px-3.5 py-2 rounded-lg text-xs font-bold transition ${
              mode === 'logs' ? 'bg-emerald-600 text-white' : 'text-slate-600'
            }`}
          >
            Histórico ({db.historicoMensagens.length})
          </button>
        </div>
      </div>

      {mode === 'individual' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setIndivFilter('atrasados')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                indivFilter === 'atrasados' ? 'bg-red-600 text-white border-red-600' : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              1. Cobrança de Atrasados ({atrasadosList.length})
            </button>
            <button
              onClick={() => setIndivFilter('lembrete')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                indivFilter === 'lembrete'
                  ? 'bg-amber-500 text-slate-950 border-amber-500'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              2. Lembrete Preventivo 3 Dias ({lembretesList.length})
            </button>
            <button
              onClick={() => setIndivFilter('faltas')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border ${
                indivFilter === 'faltas'
                  ? 'bg-orange-600 text-white border-orange-600'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              3. Alerta de Faltas Seguidas ({alunosFaltasConsecutivas.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {indivFilter === 'atrasados' &&
              atrasadosList.map((m) => {
                const aluno = db.alunos.find((a) => a.id === m.alunoId);
                const resp = db.responsaveis.find((r) => r.id === m.responsavelId);
                const turma = db.turmas.find((t) => t.id === aluno?.turmaId);
                const preview = buildWhatsappMessage(db.config.templates.atraso, { aluno, responsavel: resp, mensalidade: m });

                return (
                  <div
                    key={m.id}
                    className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-black">
                          {m.diasAtraso} dias de atraso
                        </span>
                        <span className="font-black text-base text-slate-900">{formatCurrency(m.valorFinal)}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 mt-2">
                        {resp?.nome} ({resp?.whatsapp})
                      </h4>
                      <p className="text-xs text-slate-500">
                        Atleta: {aluno?.nome} • {turma?.categoria} • Venc: {formatDateBR(m.dataVencimento)}
                      </p>
                      <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 whitespace-pre-line">
                        {preview}
                      </div>
                    </div>
                    <button
                      onClick={() => openWhatsAppAndLog({ responsavel: resp, aluno, tipo: 'Cobrança de Atraso', mensagem: preview })}
                      className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Enviar Cobrança no WhatsApp
                    </button>
                  </div>
                );
              })}

            {indivFilter === 'lembrete' &&
              lembretesList.map((m) => {
                const aluno = db.alunos.find((a) => a.id === m.alunoId);
                const resp = db.responsaveis.find((r) => r.id === m.responsavelId);
                const preview = buildWhatsappMessage(db.config.templates.lembrete, { aluno, responsavel: resp, mensalidade: m });
                return (
                  <div
                    key={m.id}
                    className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
                          {m.diasParaVencer === 0 ? 'Vence Hoje' : `Vence em ${m.diasParaVencer} dias`}
                        </span>
                        <span className="font-black text-base text-slate-900">{formatCurrency(m.valorFinal)}</span>
                      </div>
                      <h4 className="font-bold text-slate-900 mt-2">
                        {resp?.nome} ({resp?.whatsapp})
                      </h4>
                      <p className="text-xs text-slate-500">Atleta: {aluno?.nome}</p>
                      <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 whitespace-pre-line">
                        {preview}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        openWhatsAppAndLog({ responsavel: resp, aluno, tipo: 'Lembrete Preventivo', mensagem: preview })
                      }
                      className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Enviar Lembrete no WhatsApp
                    </button>
                  </div>
                );
              })}

            {indivFilter === 'faltas' &&
              alunosFaltasConsecutivas.map(({ aluno, faltasSeguidas }) => {
                const resp = db.responsaveis.find((r) => r.id === aluno.responsavelId);
                const preview = buildWhatsappMessage(db.config.templates.faltas, { aluno, responsavel: resp });
                return (
                  <div
                    key={aluno.id}
                    className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-xs font-black">
                        {faltasSeguidas} Faltas Seguidas
                      </span>
                      <h4 className="font-bold text-slate-900 mt-2">
                        {resp?.nome} ({resp?.whatsapp})
                      </h4>
                      <p className="text-xs text-slate-500">Atleta: {aluno.nome}</p>
                      <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 whitespace-pre-line">
                        {preview}
                      </div>
                    </div>
                    <button
                      onClick={() => openWhatsAppAndLog({ responsavel: resp, aluno, tipo: 'Aviso de Faltas', mensagem: preview })}
                      className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Contatar Responsável
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {mode === 'massa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900">1. Segmentar Destinatários</h3>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={segFiltro}
                onChange={(e) => setSegFiltro(e.target.value)}
                className="col-span-2 px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-bold bg-white"
              >
                <option value="todos">Todos os Responsáveis Ativos</option>
                <option value="categoria">Por Categoria (Sub-X)</option>
                <option value="inadimplentes">Apenas Inadimplentes / Atrasados</option>
                <option value="dia">Por Dia de Treino</option>
              </select>

              {segFiltro === 'categoria' && (
                <select
                  value={segCategoria}
                  onChange={(e) => setSegCategoria(e.target.value)}
                  className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option>Sub-07</option>
                  <option>Sub-09</option>
                  <option>Sub-11</option>
                  <option>Sub-13</option>
                  <option>Sub-15</option>
                  <option>Sub-17</option>
                </select>
              )}

              {segFiltro === 'dia' && (
                <select
                  value={segDia}
                  onChange={(e) => setSegDia(e.target.value)}
                  className="col-span-2 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {DAYS_OF_WEEK.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-xs font-bold text-slate-600">
                Selecionados: {selectedAlunoIds.length} de {segmentedAlunos.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedAlunoIds(
                    selectedAlunoIds.length === segmentedAlunos.length ? [] : segmentedAlunos.map((a) => a.id)
                  )
                }
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                {selectedAlunoIds.length === segmentedAlunos.length ? 'Desmarcar Todos' : 'Selecionar Todos'}
              </button>
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
              {segmentedAlunos.map((a) => {
                const resp = db.responsaveis.find((r) => r.id === a.responsavelId);
                const isSent = sentQueueIds.includes(a.id);
                return (
                  <label key={a.id} className="flex items-center justify-between p-3 hover:bg-slate-50 cursor-pointer text-xs">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={selectedAlunoIds.includes(a.id)}
                        onChange={() => toggleSelectAluno(a.id)}
                        className="w-4 h-4 accent-emerald-600"
                      />
                      <div>
                        <p className="font-bold text-slate-900">{resp?.nome}</p>
                        <p className="text-slate-500">
                          Atleta: {a.nome} • {resp?.whatsapp}
                        </p>
                      </div>
                    </div>
                    {isSent && (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                        Enviado ✓
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-slate-900">2. Mensagem & Fila de Disparo Seguro</h3>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'chuva', label: 'Aviso Chuva' },
                  { key: 'convocacao', label: 'Convocação Jogo' },
                  { key: 'atraso', label: 'Cobrança' },
                  { key: 'lembrete', label: 'Lembrete' },
                ].map((tpl) => (
                  <button
                    key={tpl.key}
                    type="button"
                    onClick={() => handleSelectMassTemplate(tpl.key)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      massTemplateKey === tpl.key ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {tpl.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {['[RESPONSAVEL]', '[ALUNO]', '[CATEGORIA]', '[VALOR]', '[CHAVE_PIX]', '[NOME_ESCOLINHA]'].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => insertVariable(v)}
                    className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold hover:bg-emerald-100"
                  >
                    + {v}
                  </button>
                ))}
              </div>
              <textarea
                rows="4"
                value={massMessage}
                onChange={(e) => setMassMessage(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {queueAlunos[0] && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[10px] font-black uppercase text-slate-400">Preview em Tempo Real (1º da fila):</span>
                <p className="text-xs text-slate-700 whitespace-pre-line mt-1">
                  {buildWhatsappMessage(massMessage, {
                    aluno: queueAlunos[0],
                    responsavel: db.responsaveis.find((r) => r.id === queueAlunos[0].responsavelId),
                    mensalidade: atrasadosList.find((m) => m.alunoId === queueAlunos[0].id),
                  })}
                </p>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold">Progresso da Fila Guiada (Anti-Bloqueio):</span>
                <span className="text-emerald-400 font-black">
                  {sentQueueIds.length} / {queueAlunos.length} enviados
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${queueAlunos.length > 0 ? (sentQueueIds.length / queueAlunos.length) * 100 : 0}%` }}
                />
              </div>

              {nextInQueue ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <div className="text-xs">
                    <span className="text-slate-400">Próximo destinatário:</span>
                    <p className="font-bold text-white">
                      {db.responsaveis.find((r) => r.id === nextInQueue.responsavelId)?.nome} (Atleta: {nextInQueue.nome})
                    </p>
                  </div>
                  <button
                    onClick={handleSendNextInQueue}
                    className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center justify-center gap-2 shadow-lg"
                  >
                    <Send className="w-4 h-4" />
                    Enviar Próximo via WhatsApp
                  </button>
                </div>
              ) : (
                <p className="text-xs text-emerald-400 font-bold text-center py-2">
                  {queueAlunos.length > 0
                    ? '✅ Todos os destinatários selecionados foram atendidos!'
                    : 'Selecione ao menos um destinatário à esquerda.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {mode === 'logs' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100">
          {db.historicoMensagens.map((log) => {
            const resp = db.responsaveis.find((r) => r.id === log.responsavelId);
            const aluno = db.alunos.find((a) => a.id === log.alunoId);
            return (
              <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">{log.tipo}</span>
                    <span className="font-bold text-sm text-slate-900">{resp?.nome}</span>
                    {aluno && <span className="text-xs text-slate-500">(Atleta: {aluno.nome})</span>}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{log.mensagem}</p>
                </div>
                <span className="text-xs text-slate-400 shrink-0">{log.dataHora}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 7. RELATÓRIOS & EXPORTAÇÃO CSV
// ============================================================================
function RelatoriosView({ db, processedMensalidades, showToast }) {
  const atrasados = processedMensalidades
    .filter((m) => m.computedStatus === 'Atrasado')
    .sort((a, b) => b.diasAtraso - a.diasAtraso);

  const exportCSV = () => {
    const headers = ['Aluno', 'Categoria', 'Responsavel', 'WhatsApp', 'Status Matricula', 'Mensalidades em Atraso', 'Valor Devido'];
    const rows = db.alunos.map((a) => {
      const resp = db.responsaveis.find((r) => r.id === a.responsavelId);
      const turma = db.turmas.find((t) => t.id === a.turmaId);
      const atr = atrasados.filter((m) => m.alunoId === a.id);
      const devido = atr.reduce((s, m) => s + m.valorFinal, 0);
      return [a.nome, turma?.categoria || '', resp?.nome || '', resp?.whatsapp || '', a.status, atr.length, devido.toFixed(2)].join(
        ';'
      );
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(';'), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `relatorio_arena_futebol_${TODAY_STR}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Relatório CSV exportado com sucesso!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Relatórios Gerenciais</h2>
          <p className="text-sm text-slate-500 mt-0.5">Análise de inadimplência, frequência por turma e exportação de dados</p>
        </div>
        <button
          onClick={exportCSV}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          Exportar Planilha CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            Ranking de Inadimplência (Por Dias de Atraso)
          </h3>
          <div className="divide-y divide-slate-100">
            {atrasados.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">Nenhuma inadimplência registrada!</p>
            ) : (
              atrasados.map((m) => {
                const aluno = db.alunos.find((a) => a.id === m.alunoId);
                const resp = db.responsaveis.find((r) => r.id === m.responsavelId);
                return (
                  <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{aluno?.nome}</p>
                      <p className="text-slate-500">
                        Resp: {resp?.nome} ({resp?.whatsapp})
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-black text-red-600 block">{formatCurrency(m.valorFinal)}</span>
                      <span className="text-red-500 font-semibold">{m.diasAtraso} dias atraso</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            Ocupação & Frequência por Categoria
          </h3>
          <div className="space-y-4">
            {db.turmas.map((t) => {
              const alunosTurma = db.alunos.filter(
                (a) => a.turmaId === t.id && (a.status === 'Ativo' || a.status === 'Bolsista')
              );
              const freqs = db.frequencias.filter((f) => f.turmaId === t.id);
              const pres = freqs.filter((f) => f.status === 'Presente' || f.status === 'Justificada').length;
              const pctPres = freqs.length > 0 ? Math.round((pres / freqs.length) * 100) : 100;

              return (
                <div key={t.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm text-slate-900">
                      {t.categoria} — {t.nome}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">Freq: {pctPres}%</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Alunos Ativos: {alunosTurma.length}/{t.limiteVagas} • Treinador: {t.treinador.split('(')[0]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. CONFIGURAÇÕES DA ESCOLINHA (ESCUDO PERSONALIZÁVEL, PIX, API WHATSAPP)
// ============================================================================
function ConfiguracoesView({ db, setDb, showToast, createSeedData }) {
  const [cfg, setCfg] = useState(db.config);
  const [newCampo, setNewCampo] = useState('');
  const [newTreinador, setNewTreinador] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setDb((prev) => ({
      ...prev,
      config: {
        ...cfg,
        mensalidadePadrao: Number(cfg.mensalidadePadrao),
        taxaMatricula: Number(cfg.taxaMatricula),
        descontoIrmaosPercent: Number(cfg.descontoIrmaosPercent),
        multaAtrasoPercent: Number(cfg.multaAtrasoPercent),
        jurosDiarioPercent: Number(cfg.jurosDiarioPercent),
        diasAlertaVencimento: Number(cfg.diasAlertaVencimento),
      },
    }));
    showToast('Configurações e identidade visual da escolinha salvas!');
  };

  const handleResetDemo = () => {
    const fresh = createSeedData();
    setDb(fresh);
    setCfg(fresh.config);
    showToast('Dados de demonstração restaurados com sucesso!');
  };

  const handleClearAll = () => {
    const empty = {
      ...db,
      alunos: [],
      responsaveis: [],
      mensalidades: [],
      lancamentosExtras: [],
      frequencias: [],
      historicoMensagens: [],
    };
    setDb(empty);
    showToast('Base de alunos e financeiro limpa para uso real!', 'warning');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Configurações & Personalização</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Escudo do clube, nome, chave PIX, regras financeiras, templates e integração API WhatsApp
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* IDENTIDADE & ESCUDO PERSONALIZÁVEL */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Identidade Visual & Escudo da Escolinha</h3>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-4 rounded-2xl bg-slate-900 text-white">
            <EscudoLogo config={cfg} size="lg" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 w-full">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Sigla no Escudo</label>
                <input
                  type="text"
                  maxLength={4}
                  value={cfg.escudo?.sigla || 'AFP'}
                  onChange={(e) => setCfg({ ...cfg, escudo: { ...cfg.escudo, sigla: e.target.value.toUpperCase() } })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-black uppercase"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Emblema Central</label>
                <select
                  value={cfg.escudo?.icone || 'trofeu'}
                  onChange={(e) => setCfg({ ...cfg, escudo: { ...cfg.escudo, icone: e.target.value } })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold"
                >
                  <option value="trofeu">Troféu Campeão</option>
                  <option value="estrela">Estrela Ouro</option>
                  <option value="raio">Raio Velocidade</option>
                  <option value="escudo">Escudo Clássico</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Cor Primária</label>
                <input
                  type="color"
                  value={cfg.escudo?.corPrimaria || '#10B981'}
                  onChange={(e) => setCfg({ ...cfg, escudo: { ...cfg.escudo, corPrimaria: e.target.value } })}
                  className="w-full h-9 rounded-xl bg-slate-800 border border-slate-700 cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Cor Secundária</label>
                <input
                  type="color"
                  value={cfg.escudo?.corSecundaria || '#0F172A'}
                  onChange={(e) => setCfg({ ...cfg, escudo: { ...cfg.escudo, corSecundaria: e.target.value } })}
                  className="w-full h-9 rounded-xl bg-slate-800 border border-slate-700 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nome da Escolinha</label>
              <input
                type="text"
                value={cfg.nomeEscolinha}
                onChange={(e) => setCfg({ ...cfg, nomeEscolinha: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Chave PIX Padrão (Inserida nas Cobranças)</label>
              <input
                type="text"
                value={cfg.chavePix}
                onChange={(e) => setCfg({ ...cfg, chavePix: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-emerald-700"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">CNPJ</label>
              <input
                type="text"
                value={cfg.cnpj}
                onChange={(e) => setCfg({ ...cfg, cnpj: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">WhatsApp Oficial</label>
              <input
                type="text"
                value={cfg.telefoneOficial}
                onChange={(e) => setCfg({ ...cfg, telefoneOficial: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Endereço do Complexo</label>
              <input
                type="text"
                value={cfg.endereco}
                onChange={(e) => setCfg({ ...cfg, endereco: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Regras Financeiras */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Regras Financeiras & Atrasos</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mensalidade Padrão (R$)</label>
              <input
                type="number"
                value={cfg.mensalidadePadrao}
                onChange={(e) => setCfg({ ...cfg, mensalidadePadrao: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Desconto Irmãos (%)</label>
              <input
                type="number"
                value={cfg.descontoIrmaosPercent}
                onChange={(e) => setCfg({ ...cfg, descontoIrmaosPercent: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Multa por Atraso (%)</label>
              <input
                type="number"
                step="0.1"
                value={cfg.multaAtrasoPercent}
                onChange={(e) => setCfg({ ...cfg, multaAtrasoPercent: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Juros ao Dia (%)</label>
              <input
                type="number"
                step="0.01"
                value={cfg.jurosDiarioPercent}
                onChange={(e) => setCfg({ ...cfg, jurosDiarioPercent: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Alerta Vencimento (Dias Antes)</label>
              <input
                type="number"
                value={cfg.diasAlertaVencimento}
                onChange={(e) => setCfg({ ...cfg, diasAlertaVencimento: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Campos e Treinadores */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900">Campos & Quadras</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Novo campo/quadra..."
                value={newCampo}
                onChange={(e) => setNewCampo(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newCampo.trim()) return;
                  setCfg({ ...cfg, campos: [...cfg.campos, newCampo.trim()] });
                  setNewCampo('');
                }}
                className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Adicionar
              </button>
            </div>
            <ul className="space-y-1.5 text-xs">
              {cfg.campos.map((c, idx) => (
                <li key={idx} className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
                  <span>{c}</span>
                  <button
                    type="button"
                    onClick={() => setCfg({ ...cfg, campos: cfg.campos.filter((_, i) => i !== idx) })}
                    className="text-red-500 font-bold"
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-slate-900">Comissão Técnica / Treinadores</h3>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Nome do treinador..."
                value={newTreinador}
                onChange={(e) => setNewTreinador(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newTreinador.trim()) return;
                  setCfg({ ...cfg, treinadores: [...cfg.treinadores, newTreinador.trim()] });
                  setNewTreinador('');
                }}
                className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                Adicionar
              </button>
            </div>
            <ul className="space-y-1.5 text-xs">
              {cfg.treinadores.map((t, idx) => (
                <li key={idx} className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
                  <span>{t}</span>
                  <button
                    type="button"
                    onClick={() => setCfg({ ...cfg, treinadores: cfg.treinadores.filter((_, i) => i !== idx) })}
                    className="text-red-500 font-bold"
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Templates & Integração API WhatsApp */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 border-b border-slate-100 pb-2">Templates WhatsApp & API Externa</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Template Cobrança de Atraso</label>
              <textarea
                rows="3"
                value={cfg.templates.atraso}
                onChange={(e) => setCfg({ ...cfg, templates: { ...cfg.templates, atraso: e.target.value } })}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Template Lembrete Preventivo</label>
              <textarea
                rows="3"
                value={cfg.templates.lembrete}
                onChange={(e) => setCfg({ ...cfg, templates: { ...cfg.templates, lembrete: e.target.value } })}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs"
              />
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-black text-slate-800 uppercase">
                  Conexão API Automatizada (Evolution API / Z-API / Cloud API)
                </span>
              </div>
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.apiConfig?.ativo || false}
                  onChange={(e) => setCfg({ ...cfg, apiConfig: { ...cfg.apiConfig, ativo: e.target.checked } })}
                  className="accent-emerald-600"
                />
                Ativar Modo API
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="URL da Instância (ex: https://api.sua-vps.com)"
                value={cfg.apiConfig?.url || ''}
                onChange={(e) => setCfg({ ...cfg, apiConfig: { ...cfg.apiConfig, url: e.target.value } })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              />
              <input
                type="password"
                placeholder="API Key / Token"
                value={cfg.apiConfig?.token || ''}
                onChange={(e) => setCfg({ ...cfg, apiConfig: { ...cfg.apiConfig, token: e.target.value } })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              />
              <input
                type="number"
                placeholder="Intervalo lote (seg)"
                value={cfg.apiConfig?.intervaloSegundos || 15}
                onChange={(e) => setCfg({ ...cfg, apiConfig: { ...cfg.apiConfig, intervaloSegundos: Number(e.target.value) } })}
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md"
          >
            Salvar Todas as Configurações
          </button>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleResetDemo}
              className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold"
            >
              Restaurar Dados Demo (16 Alunos)
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              className="px-4 py-2.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold"
            >
              Limpar Dados Demo (Iniciar do Zero)
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}