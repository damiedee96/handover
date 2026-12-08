use soroban_sdk::{contract, contractimpl, token, Address, Env};

use crate::{
    error::Error,
    storage,
    types::{
        emit_cancelled, emit_created, emit_pickup, emit_receipt, emit_refunded, Delivery, Status,
    },
};

/// Transfer `amount` of `token` from `from` to `to`.
fn transfer(env: &Env, token: &Address, from: &Address, to: &Address, amount: i128) {
    token::Client::new(env, token).transfer(from, to, &amount);
}

pub(crate) fn checked_pickup_amount(amount: u128, pickup_bps: u32) -> Result<i128, Error> {
    let numerator = amount
        .checked_mul(pickup_bps as u128)
        .ok_or(Error::Overflow)?;
    i128::try_from(numerator / 10_000).map_err(|_| Error::Overflow)
}

#[contract]
pub struct EscrowContract;

#[contractimpl]
impl EscrowContract {
    /// Create a new delivery and lock `amount` tokens in the contract.
    ///
    /// The recipient must call `confirm_receipt` to release the remainder.
    /// Returns the numeric delivery id.
    #[allow(clippy::too_many_arguments)]
    pub fn create_delivery(
        env: Env,
        sender: Address,
        courier: Address,
        recipient: Address,
        token: Address,
        amount: i128,
        pickup_bps: u32,
        expiry_ledger: u32,
    ) -> Result<u64, Error> {
        if sender == courier || sender == recipient || courier == recipient {
            return Err(Error::DuplicateParty);
        }
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }
        if pickup_bps > 5_000 {
            return Err(Error::InvalidPickupBps);
        }
        if expiry_ledger <= env.ledger().sequence()
            || !storage::expiry_fits_ttl(&env, expiry_ledger)
        {
            return Err(Error::InvalidExpiry);
        }

        sender.require_auth();

        transfer(
            &env,
            &token,
            &sender,
            &env.current_contract_address(),
            amount,
        );

        let id = storage::next_id(&env);
        let delivery = Delivery {
            sender: sender.clone(),
            courier: courier.clone(),
            recipient: recipient.clone(),
            token,
            amount,
            pickup_bps,
            expiry_ledger,
            created_ledger: env.ledger().sequence(),
            status: Status::Created,
            released: 0,
        };
        storage::save_delivery(&env, id, &delivery);

        emit_created(&env, id, sender, courier, recipient, amount);
        Ok(id)
    }

    /// Called by the courier once they physically collect the parcel.
    /// Releases `pickup_bps / 10_000 * amount` tokens to the courier.
    pub fn confirm_pickup(env: Env, id: u64) -> Result<(), Error> {
        let mut delivery = storage::load_delivery(&env, id).ok_or(Error::NotFound)?;

        delivery.courier.require_auth();

        if delivery.status != Status::Created {
            return Err(Error::InvalidState);
        }
        if env.ledger().sequence() > delivery.expiry_ledger {
            return Err(Error::Expired);
        }

        let pickup_amount = checked_pickup_amount(delivery.amount as u128, delivery.pickup_bps)?;

        if pickup_amount > 0 {
            transfer(
                &env,
                &delivery.token,
                &env.current_contract_address(),
                &delivery.courier,
                pickup_amount,
            );
        }

        delivery.released += pickup_amount;
        delivery.status = Status::PickedUp;
        storage::save_delivery(&env, id, &delivery);

        emit_pickup(&env, id, pickup_amount);
        Ok(())
    }

    /// Called by the recipient after the parcel is physically in their hands.
    /// Requires recipient authorization and releases the remaining escrow to the courier.
    pub fn confirm_receipt(env: Env, id: u64) -> Result<(), Error> {
        let mut delivery = storage::load_delivery(&env, id).ok_or(Error::NotFound)?;

        delivery.recipient.require_auth();

        if delivery.status != Status::PickedUp {
            return Err(Error::InvalidState);
        }
        if env.ledger().sequence() > delivery.expiry_ledger {
            return Err(Error::Expired);
        }

        let remaining = delivery.amount - delivery.released;
        if remaining > 0 {
            transfer(
                &env,
                &delivery.token,
                &env.current_contract_address(),
                &delivery.courier,
                remaining,
            );
        }

        delivery.released += remaining;
        delivery.status = Status::Completed;
        storage::save_delivery(&env, id, &delivery);

        emit_receipt(&env, id, remaining);
        Ok(())
    }

    /// Return the full escrow to the sender before the courier confirms pickup.
    pub fn cancel(env: Env, id: u64) -> Result<(), Error> {
        let mut delivery = storage::load_delivery(&env, id).ok_or(Error::NotFound)?;

        delivery.sender.require_auth();
        if delivery.status != Status::Created {
            return Err(Error::InvalidState);
        }

        let remaining = delivery.amount - delivery.released;
        if remaining > 0 {
            transfer(
                &env,
                &delivery.token,
                &env.current_contract_address(),
                &delivery.sender,
                remaining,
            );
        }

        delivery.status = Status::Cancelled;
        storage::save_delivery(&env, id, &delivery);
        emit_cancelled(&env, id, remaining);
        Ok(())
    }

    /// Reclaim unreleased funds after `expiry_ledger` has passed.
    pub fn refund(env: Env, id: u64) -> Result<(), Error> {
        let mut delivery = storage::load_delivery(&env, id).ok_or(Error::NotFound)?;

        delivery.sender.require_auth();

        if env.ledger().sequence() <= delivery.expiry_ledger {
            return Err(Error::NotExpired);
        }
        if delivery.status == Status::Completed
            || delivery.status == Status::Refunded
            || delivery.status == Status::Cancelled
        {
            return Err(Error::InvalidState);
        }

        let unreleased = delivery.amount - delivery.released;
        if unreleased > 0 {
            transfer(
                &env,
                &delivery.token,
                &env.current_contract_address(),
                &delivery.sender,
                unreleased,
            );
        }

        delivery.status = Status::Refunded;
        storage::save_delivery(&env, id, &delivery);

        emit_refunded(&env, id, unreleased);
        Ok(())
    }

    /// Extend the persistent storage lifetime of a delivery. Anyone may call this.
    pub fn extend_ttl(env: Env, id: u64) -> Result<(), Error> {
        let delivery = storage::load_delivery(&env, id).ok_or(Error::NotFound)?;
        storage::extend_delivery_ttl(&env, id, delivery.expiry_ledger);
        Ok(())
    }

    /// Read the delivery record.
    pub fn get_delivery(env: Env, id: u64) -> Result<Delivery, Error> {
        storage::load_delivery(&env, id).ok_or(Error::NotFound)
    }
}

#[cfg(test)]
mod math_tests {
    use super::checked_pickup_amount;
    use crate::Error;

    #[test]
    fn pickup_multiplication_overflow_returns_contract_error() {
        assert_eq!(checked_pickup_amount(u128::MAX, 2), Err(Error::Overflow));
    }
}
