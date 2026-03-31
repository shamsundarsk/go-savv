import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type AvatarState =
  | "EXCELLENT"
  | "GOOD"
  | "AVERAGE"
  | "WARNING"
  | "CRITICAL";
export type AvatarMood = "HAPPY" | "CALM" | "NEUTRAL" | "STRESSED" | "EXHAUSTED";
export type AvatarEnvironment =
  | "park"
  | "room"
  | "workspace"
  | "cloudy"
  | "storm";
export type EnergyBehavior = "active" | "normal" | "slow" | "weak";

export interface Transaction {
  id: string;
  amount: number;
  merchant: string;
  timestamp: number;
  type: "debit" | "credit";
  category?: string;
}

export interface AvatarData {
  state: AvatarState;
  mood: AvatarMood;
  energy: number;
  energyBehavior: EnergyBehavior;
  environment: AvatarEnvironment;
  stage: 1 | 2 | 3 | 4;
}

export interface DailySummary {
  date: string;
  spend: number;
  goal: number;
  underGoal: boolean;
}

export type AnimalType = "panda" | "cat" | "dog";

interface AppContextType {
  transactions: Transaction[];
  dailyGoal: number;
  dailySpend: number;
  avatar: AvatarData;
  dailySummaries: DailySummary[];
  consistentDays: number;
  hasOnboarded: boolean;
  selectedAnimal: AnimalType;
  userName: string;
  addTransaction: (t: Omit<Transaction, "id">) => void;
  setDailyGoal: (goal: number) => void;
  completeOnboarding: () => void;
  deleteTransaction: (id: string) => void;
  setSelectedAnimal: (animal: AnimalType) => Promise<void>;
  setUserName: (name: string) => Promise<void>;
  todayTransactions: Transaction[];
}

const AppContext = createContext<AppContextType | null>(null);

function getAvatarState(ratio: number): AvatarState {
  if (ratio <= 0.5) return "EXCELLENT";
  if (ratio <= 0.75) return "GOOD";
  if (ratio <= 1.0) return "AVERAGE";
  if (ratio <= 1.2) return "WARNING";
  return "CRITICAL";
}

function getMood(state: AvatarState): AvatarMood {
  const map: Record<AvatarState, AvatarMood> = {
    EXCELLENT: "HAPPY",
    GOOD: "CALM",
    AVERAGE: "NEUTRAL",
    WARNING: "STRESSED",
    CRITICAL: "EXHAUSTED",
  };
  return map[state];
}

function getEnvironment(state: AvatarState): AvatarEnvironment {
  const map: Record<AvatarState, AvatarEnvironment> = {
    EXCELLENT: "park",
    GOOD: "room",
    AVERAGE: "workspace",
    WARNING: "cloudy",
    CRITICAL: "storm",
  };
  return map[state];
}

function getEnergy(ratio: number): number {
  return Math.max(0, Math.min(100, Math.round(100 - ratio * 100)));
}

function getEnergyBehavior(energy: number): EnergyBehavior {
  if (energy >= 80) return "active";
  if (energy >= 50) return "normal";
  if (energy >= 30) return "slow";
  return "weak";
}

function getStage(days: number): 1 | 2 | 3 | 4 {
  if (days >= 20) return 4;
  if (days >= 10) return 3;
  if (days >= 5) return 2;
  return 1;
}

function getTodayKey(): string {
  return new Date().toISOString().split("T")[0];
}

function computeAvatar(
  dailySpend: number,
  dailyGoal: number,
  consistentDays: number
): AvatarData {
  const ratio = dailyGoal > 0 ? dailySpend / dailyGoal : 0;
  const state = getAvatarState(ratio);
  const energy = getEnergy(ratio);
  return {
    state,
    mood: getMood(state),
    energy,
    energyBehavior: getEnergyBehavior(energy),
    environment: getEnvironment(state),
    stage: getStage(consistentDays),
  };
}

const STORAGE_KEYS = {
  transactions: "@gosav_transactions",
  goal: "@gosav_goal",
  summaries: "@gosav_summaries",
  onboarded: "@gosav_onboarded",
  animal: "@gosav_animal",
  userName: "@gosav_username",
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dailyGoal, setDailyGoalState] = useState(1500);
  const [dailySummaries, setDailySummaries] = useState<DailySummary[]>([]);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [selectedAnimal, setSelectedAnimalState] = useState<AnimalType>("panda");
  const [userName, setUserNameState] = useState<string>("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [txJson, goalJson, summariesJson, onboardedJson, animalJson, userNameJson] =
        await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.transactions),
          AsyncStorage.getItem(STORAGE_KEYS.goal),
          AsyncStorage.getItem(STORAGE_KEYS.summaries),
          AsyncStorage.getItem(STORAGE_KEYS.onboarded),
          AsyncStorage.getItem(STORAGE_KEYS.animal),
          AsyncStorage.getItem(STORAGE_KEYS.userName),
        ]);

      if (txJson) setTransactions(JSON.parse(txJson));
      if (goalJson) setDailyGoalState(JSON.parse(goalJson));
      if (summariesJson) setDailySummaries(JSON.parse(summariesJson));
      if (onboardedJson) setHasOnboarded(JSON.parse(onboardedJson));
      if (animalJson) setSelectedAnimalState(JSON.parse(animalJson));
      if (userNameJson) setUserNameState(JSON.parse(userNameJson));
    } catch (_) {}
  }

  const todayKey = getTodayKey();

  const todayTransactions = transactions.filter((t) => {
    const txDate = new Date(t.timestamp).toISOString().split("T")[0];
    return txDate === todayKey && t.type === "debit";
  });

  const dailySpend = todayTransactions.reduce((sum, t) => sum + t.amount, 0);

  const consistentDays = dailySummaries.filter((s) => s.underGoal).length;

  const avatar = computeAvatar(dailySpend, dailyGoal, consistentDays);

  const addTransaction = useCallback(
    async (t: Omit<Transaction, "id">) => {
      const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const newTx: Transaction = { ...t, id };
      const updated = [newTx, ...transactions];
      setTransactions(updated);
      await AsyncStorage.setItem(
        STORAGE_KEYS.transactions,
        JSON.stringify(updated)
      );
    },
    [transactions]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const updated = transactions.filter((t) => t.id !== id);
      setTransactions(updated);
      await AsyncStorage.setItem(
        STORAGE_KEYS.transactions,
        JSON.stringify(updated)
      );
    },
    [transactions]
  );

  const setDailyGoal = useCallback(async (goal: number) => {
    setDailyGoalState(goal);
    await AsyncStorage.setItem(STORAGE_KEYS.goal, JSON.stringify(goal));
  }, []);

  const completeOnboarding = useCallback(async () => {
    setHasOnboarded(true);
    await AsyncStorage.setItem(STORAGE_KEYS.onboarded, JSON.stringify(true));
  }, []);

  const setSelectedAnimal = useCallback(async (animal: AnimalType) => {
    setSelectedAnimalState(animal);
    await AsyncStorage.setItem(STORAGE_KEYS.animal, JSON.stringify(animal));
  }, []);

  const setUserName = useCallback(async (name: string) => {
    setUserNameState(name);
    await AsyncStorage.setItem(STORAGE_KEYS.userName, JSON.stringify(name));
  }, []);

  return (
    <AppContext.Provider
      value={{
        transactions,
        dailyGoal,
        dailySpend,
        avatar,
        dailySummaries,
        consistentDays,
        hasOnboarded,
        selectedAnimal,
        userName,
        addTransaction,
        setDailyGoal,
        completeOnboarding,
        deleteTransaction,
        setSelectedAnimal,
        setUserName,
        todayTransactions,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
