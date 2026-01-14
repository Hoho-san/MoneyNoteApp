// HomeScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
  TextInput,
  Modal,
  BackHandler,
} from 'react-native';
import { NoteItem } from '../components/NoteItem';
import { Account } from '../types';
import {
  initDatabase,
  getAllAccounts,
  getTotalNetWorth,
  getGreeting,
  saveGreeting as saveGreetingToDB,
} from '../database/db';
import { useTheme } from '../context/ThemeContext';

import EyeIcon from '../../assets/icon/eye-solid-full.svg';
import EyeSlashIcon from '../../assets/icon/eye-slash-solid-full.svg';
import MoonIcon from '../../assets/icon/moon-regular-full.svg';
import SunIcon from '../../assets/icon/circle-regular-full.svg';

interface HomeScreenProps {
  onAddPress: () => void;
  onEditPress: (account: Account) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onAddPress, onEditPress }) => {
  const { isDarkMode, toggleTheme, colors } = useTheme();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [totalNetWorth, setTotalNetWorth] = useState(0);
  const [showAmount, setShowAmount] = useState(true);
  const [greeting, setGreeting] = useState('Hi Good day,');
  const [showEditGreeting, setShowEditGreeting] = useState(false);
  const [tempGreeting, setTempGreeting] = useState('');

  useEffect(() => {
    setupDatabase();
    loadGreeting();

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      Alert.alert('Exit App', 'Do you want to exit?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Exit', onPress: () => BackHandler.exitApp() },
      ]);
      return true;
    });

    return () => backHandler.remove();
  }, []);

  const setupDatabase = async () => {
    try {
      await initDatabase();
      await loadAccounts();
      await loadTotalNetWorth();
    } catch (error) {
      console.error('Setup error:', error);
      Alert.alert('Error', 'Failed to initialize database');
    }
  };

  const loadGreeting = async () => {
    try {
      const savedGreeting = await getGreeting();
      setGreeting(savedGreeting);
    } catch (error) {
      console.log('Error loading greeting:', error);
    }
  };

  const saveGreeting = async (newGreeting: string) => {
    try {
      await saveGreetingToDB(newGreeting);
      setGreeting(newGreeting);
    } catch (error) {
      console.error('Error saving greeting:', error);
      Alert.alert('Error', 'Failed to save greeting');
    }
  };

  const handleEditGreeting = () => {
    setTempGreeting(greeting);
    setShowEditGreeting(true);
  };

  const handleSaveGreeting = () => {
    if (tempGreeting.trim()) {
      saveGreeting(tempGreeting.trim());
    }
    setShowEditGreeting(false);
  };

  const loadAccounts = async () => {
    try {
      const allAccounts = await getAllAccounts();
      const sortedAccounts = [...allAccounts].sort((a, b) => b.amount - a.amount);
      setAccounts(sortedAccounts);
    } catch (error) {
      console.error('Load accounts error:', error);
    }
  };

  const loadTotalNetWorth = async () => {
    try {
      const total = await getTotalNetWorth();
      setTotalNetWorth(total);
    } catch (error) {
      console.error('Load total error:', error);
    }
  };

  const formatCurrency = (value: number) => {
    return `₱ ${value.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleExit = () => {
    Alert.alert('Exit App', 'Do you want to exit?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Exit', onPress: () => BackHandler.exitApp() },
    ]);
  };

  const renderItem = ({ item }: { item: Account | string }) => {
    if (item === 'add-button') {
      return (
        <View style={styles.gridItem}>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={onAddPress}
            activeOpacity={0.7}
          >
            <View style={[styles.addIconContainer, { backgroundColor: colors.input }]}>
              <Text style={[styles.addIcon, { color: colors.textSecondary }]}>+</Text>
            </View>
            <Text style={[styles.addText, { color: colors.textSecondary }]}>Add Account</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.gridItem}>
        <NoteItem
          account={item as Account}
          onPress={() => onEditPress(item as Account)}
          showAmount={showAmount}
        />
      </View>
    );
  };

  const data = [...accounts, 'add-button'];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Fixed Header */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={handleEditGreeting}>
            <Text style={[styles.greeting, { color: colors.textSecondary }]}>{greeting}</Text>
          </TouchableOpacity>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              onPress={toggleTheme} 
              style={[styles.themeToggle, { backgroundColor: colors.input }]}
              activeOpacity={0.7}
            >
             {isDarkMode ? (
                <MoonIcon width={20} height={20} fill="violet" />
              ) : (
                <SunIcon width={20} height={20} fill="gray" />
              )}
            </TouchableOpacity>
            <TouchableOpacity onPress={handleExit}>
              <Text style={[styles.closeButton, { color: colors.placeholder }]}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.netWorthCard, { backgroundColor: colors.input }]}>
          <View style={styles.netWorthContent}>
            <View>
              <Text style={[styles.netWorthLabel, { color: colors.textSecondary }]}>Total Net Worth</Text>
              <Text style={[styles.netWorthAmount, { color: colors.text }]}>
                {showAmount ? formatCurrency(totalNetWorth) : '₱ •••••••'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowAmount(prev => !prev)}
              activeOpacity={0.7}
            >
              {showAmount ? (
                <EyeIcon width={22} height={22} fill={colors.textSecondary} />
              ) : (
                <EyeSlashIcon width={22} height={22} fill={colors.textSecondary} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Scrollable Accounts Grid */}
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item, index) => 
          typeof item === 'string' ? item : item.id?.toString() || index.toString()
        }
        numColumns={2}
        contentContainerStyle={styles.gridContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Edit Greeting Modal */}
      <Modal visible={showEditGreeting} animationType="fade" transparent={true}>
        <View style={[styles.modalOverlay, { backgroundColor: colors.modalOverlay }]}>
          <View style={[styles.greetingModalContainer, { backgroundColor: colors.card }]}>
            <Text style={[styles.greetingModalTitle, { color: colors.text }]}>Edit Greeting</Text>
            <TextInput
              style={[styles.greetingInput, { 
                backgroundColor: colors.input, 
                borderColor: colors.border,
                color: colors.text 
              }]}
              value={tempGreeting}
              onChangeText={setTempGreeting}
              placeholder="Enter greeting"
              placeholderTextColor={colors.placeholder}
              autoFocus
            />
            <View style={styles.greetingButtonContainer}>
              <TouchableOpacity
                style={[styles.greetingCancelButton, { backgroundColor: colors.input }]}
                onPress={() => setShowEditGreeting(false)}
              >
                <Text style={[styles.greetingCancelText, { color: colors.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.greetingSaveButton, { backgroundColor: colors.primary }]}
                onPress={handleSaveGreeting}
              >
                <Text style={styles.greetingSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    padding: 24,
    paddingTop: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 50,
  },
  themeToggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 18,
    fontWeight: '500',
  },
  closeButton: {
    fontSize: 24,
  },
  netWorthCard: {
    borderRadius: 16,
    padding: 16,
  },
  netWorthContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  netWorthLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  netWorthAmount: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  eyeButton: {
    padding: 12,
    marginRight: -20,
    width: 60,
  },
  gridContainer: {
    padding: 20,
  },
  gridItem: {
    width: '50%',
    marginBottom: 8,
  },
  addButton: {
    borderRadius: 12,
    padding: 16,
    margin: 4,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  addIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  addIcon: {
    fontSize: 24,
  },
  addText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  greetingModalContainer: {
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  greetingModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  greetingInput: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    marginBottom: 16,
  },
  greetingButtonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  greetingCancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  greetingCancelText: {
    fontSize: 16,
    fontWeight: '600',
  },
  greetingSaveButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  greetingSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  }
});