import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  connectWallet,
  freighterInstalled,
  freighterNetworkPassphrase,
  WalletState,
} from "./wallet";
import { NETWORK_PASSPHRASE } from "./env";

export type WalletNetworkStatus =
  | "unknown"
  | "checking"
  | "testnet"
  | "mismatch"
  | "unavailable";

interface WalletContextValue {
  walletState: WalletState;
  networkStatus: WalletNetworkStatus;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [walletState, setWalletState] = useState<WalletState>({
    status: "disconnected",
  });
  const [networkStatus, setNetworkStatus] =
    useState<WalletNetworkStatus>("unknown");

  useEffect(() => {
    freighterInstalled().then((installed) => {
      if (!installed) {
        setWalletState({
          status: "error",
          message:
            "Freighter wallet extension not found. Install it from https://freighter.app",
        });
      }
    });
  }, []);

  const connect = useCallback(async () => {
    setWalletState({ status: "connecting" });
    setNetworkStatus("checking");
    try {
      const address = await connectWallet();
      setWalletState({ status: "connected", address });
      const passphrase = await freighterNetworkPassphrase();
      if (passphrase === null) {
        setNetworkStatus("unavailable");
      } else {
        setNetworkStatus(
          passphrase === NETWORK_PASSPHRASE ? "testnet" : "mismatch",
        );
      }
    } catch (err) {
      setNetworkStatus("unknown");
      setWalletState({
        status: "error",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  }, []);

  const disconnect = useCallback(() => {
    setWalletState({ status: "disconnected" });
    setNetworkStatus("unknown");
  }, []);

  return (
    <WalletContext.Provider
      value={{ walletState, networkStatus, connect, disconnect }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside <WalletProvider>");
  return ctx;
}
