import { Link } from "react-router-dom";
import { WalletButton } from "./WalletButton";
import { useWallet } from "../lib/walletContext";

export function NavBar() {
  const { networkStatus } = useWallet();
  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="navbar__brand">
        Handover
      </Link>
      <span className="navbar__network">Testnet</span>
      <div className="navbar__links">
        <Link to="/send">Send</Link>
        <Link to="/receive">Courier</Link>
        <Link to="/recipient">Recipient</Link>
        <Link to="/status">Status</Link>
      </div>
      <WalletButton />
      {networkStatus === "mismatch" && (
        <p className="network-warning" role="alert">
          Freighter is using the wrong network passphrase. Switch Freighter to
          Stellar Testnet before signing a transaction.
        </p>
      )}
      {networkStatus === "unavailable" && (
        <p className="network-warning" role="alert">
          Handover could not verify Freighter's network. Reconnect Freighter and
          confirm it is set to Stellar Testnet before signing.
        </p>
      )}
    </nav>
  );
}
