import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

const { TransactionModule } = NativeModules;
const transactionEmitter = TransactionModule ? new NativeEventEmitter(TransactionModule) : null;

export interface NativeTransaction {
  amount: number;
  type: 'DEBIT' | 'CREDIT';
  merchant: string | null;
  timestamp: number;
}

export const TransactionService = {
  subscribe: (callback: (tx: NativeTransaction) => void) => {
    if (Platform.OS !== 'android' || !transactionEmitter) return () => {};
    
    const subscription = transactionEmitter.addListener('onTransactionDetected', callback);
    return () => subscription.remove();
  },
  getTransactions: async (): Promise<NativeTransaction[]> => {
    if (Platform.OS !== 'android' || !TransactionModule) return [];
    return await TransactionModule.getTransactions();
  }
};
