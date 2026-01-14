// NoteItem.tsx

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Account, AccountTypeInfo } from '../types';
import { useTheme } from '../context/ThemeContext';

const getAccountIcon = (type: string) => {
  try {
    switch(type) {
      case 'MAYA': return require('../../assets/account/maya.png');
      case 'MARIBANK': return require('../../assets/account/maribank.png');
      case 'BPI': return require('../../assets/account/bpi.png');
      case 'BDO': return require('../../assets/account/bdo.png');
      case 'GCASH': return require('../../assets/account/gcash.png');
      case 'ETRADE': return require('../../assets/account/etrade.png');
      case 'PHYSICAL': return require('../../assets/account/physical.png');
      case 'UNIONBANK': return require('../../assets/account/unionbank.png');
      default: return null;
    }
  } catch (error) {
    console.warn(`Image not found for ${type}`);
    return null;
  }
};

const ACCOUNT_TYPES: Record<string, AccountTypeInfo> = {
  MAYA: { name: 'MAYA', icon: getAccountIcon('MAYA'), color: '#10B981' },
  MARIBANK: { name: 'MARIBANK', icon: getAccountIcon('MARIBANK'), color: '#F97316' },
  BPI: { name: 'BPI', icon: getAccountIcon('BPI'), color: '#DC2626' },
  BDO: { name: 'BDO', icon: getAccountIcon('BDO'), color: '#2563EB' },
  GCASH: { name: 'GCASH', icon: getAccountIcon('GCASH'), color: '#06B6D4' },
  ETRADE: { name: 'E-TRADE', icon: getAccountIcon('ETRADE'), color: '#7C3AED' },
  PHYSICAL: { name: 'PHYSICAL', icon: getAccountIcon('PHYSICAL'), color: '#059669' },
  UNIONBANK: { name: 'UNIONBANK', icon: getAccountIcon('UNIONBANK'), color: '#DC2626' },
};

interface NoteItemProps {
  account: Account;
  onPress: () => void;
  showAmount: boolean;
}

export const NoteItem: React.FC<NoteItemProps> = ({ account, onPress, showAmount }) => {
  const { colors } = useTheme();
  const accountInfo = ACCOUNT_TYPES[account.type];

  if (!accountInfo) {
    console.warn(`Account type "${account.type}" not found in ACCOUNT_TYPES`);
    return (
      <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={styles.errorText}>Invalid account type: {account.type}</Text>
        </View>
      </TouchableOpacity>
    );
  }

  const formatCurrency = (value: number) => {
    return `₱ ${value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <View style={styles.header}>
          <View style={[styles.iconContainer, { backgroundColor: accountInfo.color }]}>
            {accountInfo.icon ? (
              <Image source={accountInfo.icon} style={styles.icon} resizeMode="contain" />
            ) : (
              <Text style={styles.iconPlaceholder}>{account.type.substring(0, 2)}</Text>
            )}
          </View>
          <View style={styles.interestContainer}>
            {account.interest !== undefined && account.interest !== null && (
              <Text style={[styles.interestText, { color: colors.text }]}>{account.interest}%</Text>
            )}
          </View>
        </View>

        <View style={styles.amountContainer}>
          <Text style={[styles.amount, { color: colors.text }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>
            {showAmount ? formatCurrency(account.amount) : '₱ •••••'}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.accountType, { color: colors.text }]}>{account.type}</Text>
          <Text style={styles.accountCategory}>
           
          </Text>
        </View>

        <Text style={[styles.accountName, { color: colors.textSecondary }]} numberOfLines={1}>{account.name}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 4,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    shadowColor: '#595959',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    height: 160,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  icon: {
    width: '100%',
    height: '100%',
    backgroundColor: '#E5E7EB',
  },
  iconPlaceholder: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  interestContainer: {
    alignItems: 'flex-end',
  },
  interestText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  amountContainer: {
    marginBottom: 8,
    width: '100%',
  },
  amount: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accountType: {
    fontSize: 14,
    fontWeight: '600',
  },
  accountCategory: {
    fontSize: 12,
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  accountName: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
  },
});