// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { IPrimusZKTLS, Attestation } from "@primuslabs/zktls-contracts/src/IPrimusZKTLS.sol";

/// @title TradeAttestVerifier
/// @notice Verifies Primus zkTLS trading volume and asset tier attestations on EVM chains
///         with replay protection and an on chain trader credential registry.
contract TradeAttestVerifier {
    struct TraderCredential {
        string exchange;
        string metric;
        string tier;
        uint64 verifiedAt;
        bytes32 attestationHash;
        bool active;
    }

    address public immutable primusVerifier;
    uint64 public constant MAX_ATTESTATION_AGE = 15 minutes;

    mapping(bytes32 => bool) public usedAttestations;
    mapping(address => TraderCredential) public credentials;

    event TraderVerified(
        address indexed trader,
        string exchange,
        string metric,
        string tier,
        bytes32 indexed attestationHash,
        uint64 verifiedAt
    );

    error InvalidRecipient();
    error AttestationAlreadyUsed();
    error AttestationExpired();

    constructor(address _primusVerifier) {
        primusVerifier = _primusVerifier;
    }

    /// @notice Verifies a Primus zkTLS attestation and records the trader tier on chain.
    /// @param attestation The signed Primus Attestation struct generated via zkTLS SDK.
    /// @param exchange Exchange label such as Binance, OKX, or Bybit.
    /// @param metric Verified metric such as 30 Day Spot Volume or Asset Tier.
    /// @param tier Proven privacy tier such as Bronze, Silver, Gold, or Whale.
    function verifyAndRecord(
        Attestation calldata attestation,
        string calldata exchange,
        string calldata metric,
        string calldata tier
    ) external returns (bytes32 attestationHash) {
        if (attestation.recipient != msg.sender) {
            revert InvalidRecipient();
        }

        // Primus attestation timestamps are encoded in milliseconds
        uint64 attestedSec = uint64(attestation.timestamp / 1000);
        if (attestedSec + MAX_ATTESTATION_AGE < block.timestamp) {
            revert AttestationExpired();
        }

        // Verify cryptographic attestor signature against the Primus verifier contract
        IPrimusZKTLS(primusVerifier).verifyAttestation(attestation);

        attestationHash = keccak256(
            abi.encode(
                attestation.recipient,
                attestation.request.url,
                attestation.data,
                attestation.attConditions,
                attestation.timestamp
            )
        );

        if (usedAttestations[attestationHash]) {
            revert AttestationAlreadyUsed();
        }
        usedAttestations[attestationHash] = true;

        credentials[msg.sender] = TraderCredential({
            exchange: exchange,
            metric: metric,
            tier: tier,
            verifiedAt: attestedSec,
            attestationHash: attestationHash,
            active: true
        });

        emit TraderVerified(
            msg.sender,
            exchange,
            metric,
            tier,
            attestationHash,
            attestedSec
        );
    }

    /// @notice Read back a trader's verified credential status.
    function getCredential(address trader) external view returns (TraderCredential memory) {
        return credentials[trader];
    }
}
