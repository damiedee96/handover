use soroban_sdk::{contracttype, Env};

use crate::types::Delivery;

/// Storage key variants.
#[contracttype]
pub enum DataKey {
    /// Maps u64 delivery id → Delivery.
    Delivery(u64),
    /// Monotonically increasing counter; next id to allocate.
    NextId,
}

/// Keep instance data alive during routine delivery use.
const DELIVERY_LIFETIME_THRESHOLD: u32 = 17_280;
const DELIVERY_BUMP_AMOUNT: u32 = 17_280 * 30;
/// One day after expiry for the sender to submit a refund transaction.
const REFUND_MARGIN: u32 = 17_280;

fn required_delivery_ttl(expiry_ledger: u32, current_ledger: u32) -> u32 {
    expiry_ledger
        .saturating_sub(current_ledger)
        .saturating_add(REFUND_MARGIN)
}

pub fn expiry_fits_ttl(env: &Env, expiry_ledger: u32) -> bool {
    required_delivery_ttl(expiry_ledger, env.ledger().sequence()) <= env.storage().max_ttl()
}

fn delivery_ttl(env: &Env, expiry_ledger: u32) -> u32 {
    let max_ttl = env.storage().max_ttl();
    required_delivery_ttl(expiry_ledger, env.ledger().sequence())
        .max(DELIVERY_BUMP_AMOUNT.min(max_ttl))
        .min(max_ttl)
}

pub fn next_id(env: &Env) -> u64 {
    let key = DataKey::NextId;
    let id: u64 = env.storage().instance().get(&key).unwrap_or(0u64);
    env.storage().instance().set(&key, &(id + 1));
    env.storage()
        .instance()
        .extend_ttl(DELIVERY_LIFETIME_THRESHOLD, DELIVERY_BUMP_AMOUNT);
    id
}

pub fn save_delivery(env: &Env, id: u64, delivery: &Delivery) {
    let key = DataKey::Delivery(id);
    env.storage().persistent().set(&key, delivery);
    env.storage().persistent().extend_ttl(
        &key,
        DELIVERY_LIFETIME_THRESHOLD,
        delivery_ttl(env, delivery.expiry_ledger),
    );
}

pub fn extend_delivery_ttl(env: &Env, id: u64, expiry_ledger: u32) {
    let key = DataKey::Delivery(id);
    env.storage().persistent().extend_ttl(
        &key,
        DELIVERY_LIFETIME_THRESHOLD,
        delivery_ttl(env, expiry_ledger),
    );
}

pub fn load_delivery(env: &Env, id: u64) -> Option<Delivery> {
    env.storage().persistent().get(&DataKey::Delivery(id))
}
