/**
 * useKeyExchange Hook
 * 
 * Manages the session key derivation between two users.
 *
 * Protocol in this implementation:
 * 1. Both users already have long-term public keys (ECDSA P-384) in the backend.
 * 2. When a user selects a contact, both sides independently derive the same
 *    AES-256-GCM session key using a **static ECDH** exchange between:
 *      - Their own long-term private key, and
 *      - The contact's long-term public key.
 * 3. The raw ECDH shared secret is then fed through SHA-256 to produce the
 *    final AES-256-GCM session key.
 *
 * This gives you a DH/ECDH-style key agreement and HKDF/SHA-256 style
 * key derivation while keeping everything client-side and avoiding an
 * extra network round-trip.
 */

import { useState } from 'react';
import { cryptoService } from '../services/CryptoService';
export function useKeyExchange() {
  const [keyExchangeStatus, setKeyExchangeStatus] = useState('IDLE');
  const [error, setError] = useState(null);

  /**
   * Initiate key exchange with a contact
   * 
   * @param currentUserId - Your user ID
   * @param yourPrivateKey - Your long-term ECDSA private key
   * @param yourPublicKeyJWK - Your long-term public key (JWK)
   * @param contact - The contact you want to establish a session with
   * @returns Derived session key (no network packet needed in this static ECDH mode)
   */
  const initiateKeyExchange = async (currentUserId, yourPrivateKey, yourPublicKeyJWK, contact) => {
    try {
      setKeyExchangeStatus('PENDING');
      setError(null);
      console.log('🔑 Initiating key exchange with', contact.username);

      if (!contact.publicKey) {
        throw new Error('Contact public key is missing');
      }

      // Derive session key using static ECDH (our private key + their public key) + SHA-256
      const sessionKey = await cryptoService.deriveStaticSessionKeyFromLongTermKeys(
        yourPrivateKey,
        contact.publicKey
      );
      console.log('✅ Derived static ECDH + SHA-256 shared session key');

      setKeyExchangeStatus('COMPLETE');
      return {
        packet: null,
        sessionKey
      };
    } catch (err) {
      console.error('Key exchange failed:', err);
      setError(err instanceof Error ? err.message : 'Key exchange failed');
      setKeyExchangeStatus('FAILED');
      return null;
    }
  };

  /**
   * Process incoming key exchange packet
   * 
   * @param packet - Key exchange packet from initiator
   * @param yourPrivateKey - Your ECDH private key
   * @param senderPublicKey - Sender's long-term public key (for verification)
   * @returns Derived session key
   */
  const processKeyExchange = async (packet, yourECDHPrivateKey, senderPublicKey) => {
    try {
      setKeyExchangeStatus('PENDING');
      setError(null);
      console.log('🔑 Processing key exchange packet from', packet.senderId);

      // Step 1: Verify packet signature
      const isValid = await cryptoService.verifyKeyExchangePacket(packet, senderPublicKey);
      if (!isValid) {
        throw new Error('Invalid key exchange packet signature');
      }
      console.log('✅ Packet signature verified');

      // Step 2: Check timestamp freshness (prevent replay)
      const now = Date.now();
      const timeDiff = Math.abs(now - packet.timestamp);
      if (timeDiff > 5 * 60 * 1000) {
        // 5 minutes max
        throw new Error('Key exchange packet expired');
      }

      // Step 3: Import sender's ephemeral public key
      const senderEphemeralPublicKey = await cryptoService.importECDHPublicKey(packet.ephemeralPublicKey);

      // Step 4: Derive shared secret
      const sessionKey = await cryptoService.deriveSessionKey(yourECDHPrivateKey, senderEphemeralPublicKey);
      console.log('✅ Derived shared session key');
      setKeyExchangeStatus('COMPLETE');
      return sessionKey;
    } catch (err) {
      console.error('Key exchange processing failed:', err);
      setError(err instanceof Error ? err.message : 'Key exchange processing failed');
      setKeyExchangeStatus('FAILED');
      return null;
    }
  };

  /**
   * Reset key exchange state
   */
  const resetKeyExchange = () => {
    setKeyExchangeStatus('IDLE');
    setError(null);
  };
  return {
    keyExchangeStatus,
    error,
    initiateKeyExchange,
    processKeyExchange,
    resetKeyExchange
  };
}