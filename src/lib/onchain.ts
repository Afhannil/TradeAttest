import { Interface } from "ethers";
import type { PrimusAttestation } from "./types";

export const TRADE_ATTEST_VERIFIER_ABI = [
  {
    type: "function",
    name: "verifyAndRecord",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "attestation",
        type: "tuple",
        components: [
          { name: "recipient", type: "address" },
          {
            name: "request",
            type: "tuple",
            components: [
              { name: "url", type: "string" },
              { name: "header", type: "string" },
              { name: "method", type: "string" },
              { name: "body", type: "string" },
            ],
          },
          {
            name: "reponseResolve",
            type: "tuple[]",
            components: [
              { name: "keyName", type: "string" },
              { name: "parseType", type: "string" },
              { name: "parsePath", type: "string" },
            ],
          },
          { name: "data", type: "string" },
          { name: "attConditions", type: "string" },
          { name: "timestamp", type: "uint64" },
          { name: "additionParams", type: "string" },
          {
            name: "attestors",
            type: "tuple[]",
            components: [
              { name: "attestorAddr", type: "address" },
              { name: "url", type: "string" },
            ],
          },
          { name: "signatures", type: "bytes[]" },
        ],
      },
      { name: "exchange", type: "string" },
      { name: "metric", type: "string" },
      { name: "tier", type: "string" },
    ],
    outputs: [{ name: "attestationHash", type: "bytes32" }],
  },
] as const;

export function encodeVerifyAndRecordCalldata(
  attestation: PrimusAttestation,
  exchange: string,
  metric: string,
  tier: string
): string {
  const iface = new Interface(TRADE_ATTEST_VERIFIER_ABI);
  return iface.encodeFunctionData("verifyAndRecord", [
    {
      recipient: attestation.recipient,
      request: {
        url: attestation.request.url || "",
        header: attestation.request.header || "",
        method: attestation.request.method || "GET",
        body: attestation.request.body || "",
      },
      reponseResolve: (attestation.reponseResolve || []).map((r) => ({
        keyName: r.keyName || "",
        parseType: r.parseType || "",
        parsePath: r.parsePath || "",
      })),
      data: attestation.data || "{}",
      attConditions: attestation.attConditions || "[]",
      timestamp: BigInt(attestation.timestamp || Date.now()),
      additionParams: attestation.additionParams || "{}",
      attestors: (attestation.attestors || []).map((a) => ({
        attestorAddr: a.attestorAddr,
        url: a.url || "",
      })),
      signatures: attestation.signatures || [],
    },
    exchange,
    metric,
    tier,
  ]);
}

export const SOLIDITY_CONTRACT_SOURCE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { IPrimusZKTLS, Attestation } from "@primuslabs/zktls-contracts/src/IPrimusZKTLS.sol";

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

    function verifyAndRecord(
        Attestation calldata attestation,
        string calldata exchange,
        string calldata metric,
        string calldata tier
    ) external returns (bytes32 attestationHash) {
        if (attestation.recipient != msg.sender) revert InvalidRecipient();

        uint64 attestedSec = uint64(attestation.timestamp / 1000);
        if (attestedSec + MAX_ATTESTATION_AGE < block.timestamp) {
            revert AttestationExpired();
        }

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

        if (usedAttestations[attestationHash]) revert AttestationAlreadyUsed();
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
}`;
