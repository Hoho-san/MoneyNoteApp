import * as SQLite from 'expo-sqlite';
import { Account } from '../types';

const db = SQLite.openDatabaseSync('moneyaccounts.db');

export const initDatabase = async () => {
  try {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        name TEXT NOT NULL,
        amount REAL NOT NULL,
        interest REAL,
        months INTEGER,
        fromDate TEXT,
        toDate TEXT
      );
    `);
    
    db.execSync(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
  }
};

export const getGreeting = async (): Promise<string> => {
  try {
    const result = db.getFirstSync<{ value: string }>(
      'SELECT value FROM settings WHERE key = ?',
      ['greeting']
    );
    return result?.value || 'Hi, Good Day!';
  } catch (error) {
    console.error('Error getting greeting:', error);
    return 'Hi, Good Day!';
  }
};

export const saveGreeting = async (greeting: string): Promise<void> => {
  try {
    db.runSync(
      'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      ['greeting', greeting]
    );
  } catch (error) {
    console.error('Error saving greeting:', error);
    throw error;
  }
};

export const addAccount = async (account: Account): Promise<number> => {
  try {
    const result = db.runSync(
      `INSERT INTO accounts (type, name, amount, interest, months, fromDate, toDate) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        account.type,
        account.name,
        account.amount,
        account.interest || null,
        account.months || null,
        account.fromDate || null,
        account.toDate || null,
      ]
    );
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error adding account:', error);
    throw error;
  }
};

export const getAllAccounts = async (): Promise<Account[]> => {
  try {
    const result = db.getAllSync<Account>('SELECT * FROM accounts ORDER BY id DESC');
    return result;
  } catch (error) {
    console.error('Error getting accounts:', error);
    return [];
  }
};

export const updateAccount = async (id: number, account: Account): Promise<void> => {
  try {
    db.runSync(
      `UPDATE accounts SET type = ?, name = ?, amount = ?, interest = ?, months = ?, fromDate = ?, toDate = ? 
       WHERE id = ?`,
      [
        account.type,
        account.name,
        account.amount,
        account.interest || null,
        account.months || null,
        account.fromDate || null,
        account.toDate || null,
        id,
      ]
    );
  } catch (error) {
    console.error('Error updating account:', error);
    throw error;
  }
};

export const deleteAccount = async (id: number): Promise<void> => {
  try {
    db.runSync('DELETE FROM accounts WHERE id = ?', [id]);
  } catch (error) {
    console.error('Error deleting account:', error);
    throw error;
  }
};

export const getTotalNetWorth = async (): Promise<number> => {
  try {
    const result = db.getFirstSync<{ total: number }>(
      'SELECT SUM(amount) as total FROM accounts'
    );
    return result?.total || 0;
  } catch (error) {
    console.error('Error calculating net worth:', error);
    return 0;
  }
};
