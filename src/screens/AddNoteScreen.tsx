// AddNoteScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Account } from '../types';
import { addAccount, updateAccount, deleteAccount } from '../database/db';
import { useTheme } from '../context/ThemeContext';

import CreditCardIcon from '../../assets/icon/credit-card-solid-full.svg';

const ACCOUNT_TYPES = ['MAYA', 'MARIBANK', 'BPI', 'BDO', 'GCASH', 'ETRADE', 'PHYSICAL', 'UNIONBANK'];

interface AddNoteScreenProps {
  visible: boolean;
  onClose: () => void;
  onSave: () => void;
  editingAccount?: Account | null;
}

export const AddNoteScreen: React.FC<AddNoteScreenProps> = ({
  visible,
  onClose,
  onSave,
  editingAccount,
}) => {
  const { colors } = useTheme();
  const [selectedType, setSelectedType] = useState<string>('');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [interest, setInterest] = useState('');
  const [months, setMonths] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);

  useEffect(() => {
    if (editingAccount) {
      setSelectedType(editingAccount.type);
      setName(editingAccount.name);
      setAmount(formatNumberWithCommas(editingAccount.amount.toString()));
      setInterest(editingAccount.interest?.toString() || '');
      setMonths(editingAccount.months?.toString() || '');
      setFromDate(editingAccount.fromDate || '');
      setToDate(editingAccount.toDate || '');
    } else {
      resetForm();
    }
  }, [editingAccount, visible]);

  const resetForm = () => {
    setSelectedType('');
    setName('');
    setAmount('');
    setInterest('');
    setMonths('');
    setFromDate('');
    setToDate('');
  };

  const formatNumberWithCommas = (value: string) => {
    const number = value.replace(/,/g, '');
    if (number === '' || isNaN(Number(number))) return value.replace(/,/g, '');
    
    const parts = number.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  const handleAmountChange = (text: string) => {
    const formatted = formatNumberWithCommas(text);
    setAmount(formatted);
  };

  const parseAmount = (value: string): number => {
    return parseFloat(value.replace(/,/g, '')) || 0;
  };

  const handleSave = async () => {
    const accountData: Account = {
      type: selectedType as any,
      name,
      amount: parseAmount(amount),
      interest: interest ? parseFloat(interest) : undefined,
      months: months ? parseInt(months) : undefined,
      fromDate: fromDate || undefined,
      toDate: toDate || undefined,
    };

    try {
      if (editingAccount?.id) {
        await updateAccount(editingAccount.id, accountData);
      } else {
        await addAccount(accountData);
      }
      onSave();
      onClose();
      resetForm();
    } catch (error) {
      console.error('Save error:', error);
      Alert.alert('Error', 'Failed to save account');
    }
  };

  const handleDelete = () => {
    if (!editingAccount?.id) return;

    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete this account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteAccount(editingAccount.id!);
              onSave();
              onClose();
              resetForm();
            } catch (error) {
              console.error('Delete error:', error);
              Alert.alert('Error', 'Failed to delete account');
            }
          },
        },
      ]
    );
  };

  const handleFromDateChange = (event: any, selectedDate?: Date) => {
    setShowFromDatePicker(false);
    if (selectedDate) {
      setFromDate(selectedDate.toISOString().split('T')[0]);
    }
  };

  const handleToDateChange = (event: any, selectedDate?: Date) => {
    setShowToDatePicker(false);
    if (selectedDate) {
      setToDate(selectedDate.toISOString().split('T')[0]);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.modalOverlay, { backgroundColor: colors.modalOverlay }]}
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.card }]}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={[styles.closeButtonText, { color: colors.placeholder }]}>✕</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={[styles.iconContainer, { backgroundColor: colors.input }]}>
              <CreditCardIcon width={28} height={28} fill={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {editingAccount ? 'Edit Account' : 'Add Account'}
            </Text>
          </View>

          <ScrollView 
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            scrollEnabled={!showTypeDropdown}
          >
            {/* Account Type */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Choose Account:</Text>
              <TouchableOpacity
                style={[styles.dropdown, { backgroundColor: colors.input, borderColor: colors.border }]}
                onPress={() => setShowTypeDropdown(!showTypeDropdown)}
              >
                <Text style={[styles.dropdownText, { color: colors.text }]}>{selectedType}</Text>
                <Text style={[styles.dropdownArrow, { color: colors.textSecondary }]}>▼</Text>
              </TouchableOpacity>

              {showTypeDropdown && (
                <View style={[styles.dropdownList, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <ScrollView style={styles.dropdownScroll} nestedScrollEnabled={true}>
                    {ACCOUNT_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[styles.dropdownItem, { borderBottomColor: colors.border }]}
                        onPress={() => {
                          setSelectedType(type);
                          setShowTypeDropdown(false);
                        }}
                      >
                        <Text style={[styles.dropdownItemText, { color: colors.text }]}>{type}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Name */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Name:</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
                value={name}
                onChangeText={setName}
                placeholder="Account name"
                placeholderTextColor={colors.placeholder}
              />
            </View>

            {/* Amount */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Amount:</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
                value={amount}
                onChangeText={handleAmountChange}
                placeholder="0.00"
                placeholderTextColor={colors.placeholder}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Interest */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Interest: (optional)</Text>
              <View style={[styles.inputWithSuffix, { backgroundColor: colors.input, borderColor: colors.border }]}>
                <TextInput
                  style={[styles.inputWithText, { color: colors.text }]}
                  value={interest}
                  onChangeText={setInterest}
                  placeholder="0"
                  placeholderTextColor={colors.placeholder}
                  keyboardType="decimal-pad"
                />
                <Text style={[styles.suffixText, { color: colors.textSecondary }]}>%</Text>
              </View>
            </View>

            {/* Months */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Months: (optional)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.input, borderColor: colors.border, color: colors.text }]}
                value={months}
                onChangeText={setMonths}
                placeholder="6"
                placeholderTextColor={colors.placeholder}
                keyboardType="number-pad"
              />
            </View>

            {/* From Date */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>From: (optional)</Text>
              <TouchableOpacity 
                style={[styles.dateInput, { backgroundColor: colors.input, borderColor: colors.border }]}
                onPress={() => setShowFromDatePicker(true)}
              >
                <Text style={fromDate ? [styles.dateText, { color: colors.text }] : [styles.datePlaceholder, { color: colors.placeholder }]}>
                  {fromDate || 'Select date'}
                </Text>
                <Text style={styles.calendarIcon}>📅</Text>
              </TouchableOpacity>
              {showFromDatePicker && (
                <DateTimePicker
                  value={fromDate ? new Date(fromDate) : new Date()}
                  mode="date"
                  display="default"
                  onChange={handleFromDateChange}
                />
              )}
            </View>

            {/* To Date */}
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>To: (optional)</Text>
              <TouchableOpacity 
                style={[styles.dateInput, { backgroundColor: colors.input, borderColor: colors.border }]}
                onPress={() => setShowToDatePicker(true)}
              >
                <Text style={toDate ? [styles.dateText, { color: colors.text }] : [styles.datePlaceholder, { color: colors.placeholder }]}>
                  {toDate || 'Select date'}
                </Text>
                <Text style={styles.calendarIcon}>📅</Text>
              </TouchableOpacity>
              {showToDatePicker && (
                <DateTimePicker
                  value={toDate ? new Date(toDate) : new Date()}
                  mode="date"
                  display="default"
                  onChange={handleToDateChange}
                />
              )}
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.buttonContainer}>
            {editingAccount && (
              <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                <Text style={styles.deleteButtonText}>DELETE</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={[styles.cancelButton, { backgroundColor: colors.input }]} onPress={onClose}>
              <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveButton, { backgroundColor: colors.primary }]} onPress={handleSave}>
              <Text style={styles.saveButtonText}>SAVE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
    padding: 8,
  },
  closeButtonText: {
    fontSize: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  inputWithSuffix: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
  },
  inputWithText: {
    flex: 1,
    padding: 12,
    fontSize: 16,
  },
  suffixText: {
    fontSize: 16,
    fontWeight: '600',
    paddingRight: 12,
  },
  dateInput: {
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 16,
  },
  datePlaceholder: {
    fontSize: 16,
  },
  calendarIcon: {
    fontSize: 20,
  },
  dropdown: {
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
  },
  dropdownText: {
    fontSize: 16,
    fontWeight: '500',
  },
  dropdownArrow: {
    fontSize: 12,
  },
  dropdownList: {
    borderRadius: 8,
    marginTop: 4,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    maxHeight: 200,
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
  },
  dropdownItemText: {
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  deleteButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    backgroundColor: '#DC2626',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  cancelButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  saveButton: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});