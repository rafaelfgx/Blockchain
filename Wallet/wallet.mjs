import { BIP32Factory } from "bip32";
import bip39 from "bip39";
import * as bitcoin from "bitcoinjs-lib";
import * as ecc from "tiny-secp256k1";

const network = bitcoin.networks.testnet;
const mnemonic = bip39.generateMnemonic();
const node = BIP32Factory(ecc).fromSeed(bip39.mnemonicToSeedSync(mnemonic), network).derivePath("m/84'/1'/0'/0/0");
const { address } = bitcoin.payments.p2wpkh({ pubkey: node.publicKey, network });

console.log({
    mnemonic,
    private: node.toWIF(),
    public: Buffer.from(node.publicKey).toString("hex"),
    address
});
