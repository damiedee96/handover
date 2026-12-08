use soroban_sdk::contracterror;

#[contracterror]
#[derive(Copy, Clone, Debug, PartialEq)]
#[repr(u32)]
/// Contract errors use stable numeric codes. Discriminant 6 is retired and stays unused.
pub enum Error {
    /// Delivery with this id does not exist.
    NotFound = 1,
    /// pickup_bps exceeds 5000 (50%).
    InvalidPickupBps = 2,
    /// expiry_ledger is not in the future.
    InvalidExpiry = 3,
    /// Delivery is in a state that does not allow this operation.
    InvalidState = 5,
    /// Expiry ledger has not passed yet (too early to refund).
    NotExpired = 7,
    /// Amount must be positive.
    InvalidAmount = 8,
    /// Sender, courier, and recipient must be different accounts.
    DuplicateParty = 9,
    /// Arithmetic exceeded the supported amount range.
    Overflow = 10,
    /// Pickup or receipt was attempted after the expiry ledger.
    Expired = 11,
}
