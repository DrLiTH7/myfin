import { TipoTransacao } from '@/src/types/finance';

export interface AtalhoRapido {
  id: string;
  label: string;
  icone: string;
  tipo: TipoTransacao;
  categoriaNome: string;
  descricaoPadrao?: string;
}

export const ATALHOS_RAPIDOS: AtalhoRapido[] = [
  {
    id: 'supermercado',
    label: 'Supermercado',
    icone: 'cart-outline',
    tipo: 'DESPESA',
    categoriaNome: 'Supermercado',
  },
  {
    id: 'combustivel',
    label: 'Combustível',
    icone: 'car-outline',
    tipo: 'DESPESA',
    categoriaNome: 'Transporte',
    descricaoPadrao: 'Combustível',
  },
  {
    id: 'padaria',
    label: 'Padaria',
    icone: 'restaurant-outline',
    tipo: 'DESPESA',
    categoriaNome: 'Alimentação',
    descricaoPadrao: 'Padaria',
  },
  {
    id: 'renda-extra',
    label: 'Renda Extra',
    icone: 'briefcase-outline',
    tipo: 'RENDA_EXTRA',
    categoriaNome: 'Renda Extra / Freela',
  },
];
