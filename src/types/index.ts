export interface Account {
  id?: number;
  type: 'MAYA' | 'MARIBANK' | 'BPI' | 'BDO' | 'GCASH' | 'ETRADE' | 'PHYSICAL' | 'UNIONBANK';
  name: string;
  amount: number;
  interest?: number;
  months?: number;
  fromDate?: string;
  toDate?: string;
}

export interface AccountTypeInfo {
  name: string;
  icon: any;
  color: string;
}