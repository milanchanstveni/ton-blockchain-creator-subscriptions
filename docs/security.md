# Security Documentation

## Threat Model

### Attack Vectors

1. **Payment Replay Attacks**
   - Risk: Same transaction processed multiple times
   - Mitigation: Deduplication by tx_hash in database

2. **Plugin Hijacking**
   - Risk: Creator changes payee address after plugin installation
   - Mitigation: Payee address is immutable in plugin contract

3. **Charge Frequency Manipulation**
   - Risk: Multiple charges within same period
   - Mitigation: On-chain enforcement in plugin contract

4. **Access Control Bypass**
   - Risk: User gains access without valid subscription
   - Mitigation: Bot access synchronized with subscription status, periodic reconciliation

5. **Invite Link Leakage**
   - Risk: Single-use invite links shared publicly
   - Mitigation: Links expire quickly, one-time use enforced

6. **API Replay Attacks**
   - Risk: Reusing authentication tokens
   - Mitigation: Nonce-based authentication, JWT expiration

7. **Subscription State Manipulation**
   - Risk: Off-chain state out of sync with on-chain
   - Mitigation: Chain watcher reconciles state, grace period for failures

## Security Measures

### On-Chain

- **Immutable Payee**: Plugin payee address cannot be changed
- **Charge Frequency**: Enforced on-chain (once per period)
- **Amount Verification**: Plugin stores exact amount

### Off-Chain

- **Payment Deduplication**: Unique constraint on tx_hash
- **Idempotent Processing**: Charge attempts deduplicated
- **State Machine**: Subscription status transitions are deterministic
- **Access Synchronization**: Bot access matches subscription status

### API Security

- **JWT Authentication**: Token-based auth with expiration
- **Nonce Verification**: Prevents replay attacks
- **Input Validation**: Zod schemas for all inputs
- **Rate Limiting**: (To be implemented)

### Database

- **Unique Constraints**: Prevent duplicate records
- **Foreign Keys**: Maintain referential integrity
- **Indexes**: Optimize queries, prevent race conditions

## Best Practices

1. **Never commit secrets**: Use environment variables
2. **Verify contract addresses**: Always verify on-chain
3. **Monitor chain watcher**: Ensure it's running and processing
4. **Regular reconciliation**: Verify off-chain state matches on-chain
5. **Access audits**: Periodically verify channel access matches subscriptions

## Incident Response

1. **Payment Issues**: Check chain watcher, verify transactions
2. **Access Issues**: Reconcile subscription status, check bot logs
3. **Plugin Issues**: Verify plugin address, check on-chain state
4. **Security Breach**: Rotate secrets, audit logs, notify users
