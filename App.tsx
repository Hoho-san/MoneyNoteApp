// App.tsx

import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { HomeScreen } from './src/screens/HomeScreen';
import { AddNoteScreen } from './src/screens/AddNoteScreen';
import { Account } from './src/types';
import { ThemeProvider } from './src/context/ThemeContext';

function AppContent() {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAddPress = () => {
    setEditingAccount(null);
    setShowAddModal(true);
  };

  const handleEditPress = (account: Account) => {
    setEditingAccount(account);
    setShowAddModal(true);
  };

  const handleClose = () => {
    setShowAddModal(false);
    setEditingAccount(null);
  };

  const handleSave = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <>
      <StatusBar style="auto" />
      <HomeScreen
        key={refreshKey}
        onAddPress={handleAddPress}
        onEditPress={handleEditPress}
      />
      <AddNoteScreen
        visible={showAddModal}
        onClose={handleClose}
        onSave={handleSave}
        editingAccount={editingAccount}
      />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}